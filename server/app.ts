import { randomBytes } from 'node:crypto'
import { existsSync } from 'node:fs'
import { resolve } from 'node:path'
import express from 'express'
import type { Request, Response } from 'express'
import { sentences, words } from '../src/data/curriculum.ts'
import { lessons } from '../src/data/lessons.ts'
import { hskPassMark, hskTestSize, parseHskId } from '../src/data/hsk.ts'
import { hasHskWord } from './hsk.ts'
import type { LearningStore } from './db.ts'
import { analyzeSegmentation } from './segmentation.ts'

const cookieName = 'decoder_session'

function knownWord(id: unknown): id is string {
  if (typeof id !== 'string') return false
  const hsk = parseHskId(id)
  return hsk ? hasHskWord(hsk.level, hsk.hanzi) : Object.hasOwn(words, id)
}

async function sessionId(req: Request, res: Response, store: LearningStore, resolveLearner?: (token: string, kind: 'auth' | 'guest') => Promise<string | undefined>): Promise<string> {
  const authName = process.env.COOKIE_SECURE === 'true' ? '__Host-decoder_auth' : 'decoder_auth_dev'
  const auth = req.headers.cookie?.split(';').map((part) => part.trim())
    .find((part) => part.startsWith(`${authName}=`))?.slice(authName.length + 1)
  if (auth && resolveLearner) {
    const learner = await resolveLearner(auth, 'auth')
    if (learner) return learner
  }
  const cookie = req.headers.cookie?.split(';').map((part) => part.trim())
    .find((part) => part.startsWith(`${cookieName}=`))?.slice(cookieName.length + 1)
  if (cookie && /^[a-f0-9]{48}$/.test(cookie) && await store.hasSession(cookie)) {
    return resolveLearner ? (await resolveLearner(cookie, 'guest') ?? cookie) : cookie
  }

  const id = randomBytes(24).toString('hex')
  await store.createSession(id)
  res.cookie(cookieName, id, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.COOKIE_SECURE === 'true',
    path: '/',
    maxAge: 1000 * 60 * 60 * 24 * 365,
  })
  return resolveLearner ? (await resolveLearner(id, 'guest') ?? id) : id
}

export function createApp(store: LearningStore, serveClient = false, options?: {
  resolveLearner?: (token: string, kind: 'auth' | 'guest') => Promise<string | undefined>
  accountsRouter?: express.Router
  readiness?: () => Promise<void>
}) {
  const app = express()
  app.disable('x-powered-by')
  app.use(express.json({ limit: '8kb' }))
  app.use('/api', (_req, res, next) => { res.setHeader('Cache-Control', 'no-store'); next() })
  if (options?.accountsRouter) app.use('/api', (req, res, next) => {
    if (req.method === 'GET' || req.method === 'HEAD') return next()
    const expected = process.env.APP_ORIGIN
    const legacy = req.path === '/account/transfer-code' && process.env.LEGACY_ORIGIN && req.headers.origin === process.env.LEGACY_ORIGIN
    if (!legacy && (!expected || req.headers.origin !== expected)) return res.status(403).json({ error: 'invalid_origin' })
    next()
  })
  if (options?.accountsRouter) app.use('/api/account', options.accountsRouter)

  app.get('/api/health', async (_req, res) => {
    try { await options?.readiness?.(); res.json({ ok: true }) }
    catch { res.status(503).json({ ok: false }) }
  })
  app.get('/api/progress', async (req, res) => {
    res.json(await store.progress(await sessionId(req, res, store, options?.resolveLearner)))
  })
  app.post('/api/profile', async (req, res) => {
    const profile = req.body ?? {}
    if (
      !['new', 'basic', 'intermediate'].includes(profile.level) ||
      !Number.isInteger(profile.targetHsk) || profile.targetHsk < 1 || profile.targetHsk > 6 ||
      typeof profile.targetDate !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(profile.targetDate) ||
      Number.isNaN(Date.parse(profile.targetDate)) ||
      !Number.isInteger(profile.dailyMinutes) || profile.dailyMinutes < 15 || profile.dailyMinutes > 360 ||
      typeof profile.handwriting !== 'boolean' ||
      !['vi-VN', 'en-US'].includes(profile.explanationLocale)
    ) return res.status(400).json({ error: 'invalid_profile' })
    const id = await sessionId(req, res, store, options?.resolveLearner)
    await store.saveProfile(id, profile)
    return res.json(await store.progress(id))
  })
  app.post('/api/progress/words', async (req, res) => {
    const { wordId, saved } = req.body ?? {}
    if (!knownWord(wordId) || typeof saved !== 'boolean') {
      return res.status(400).json({ error: 'invalid_word' })
    }
    const id = await sessionId(req, res, store, options?.resolveLearner)
    await store.setWord(id, wordId, saved)
    return res.json(await store.progress(id))
  })
  app.post('/api/progress/sentences', async (req, res) => {
    const { sentenceId } = req.body ?? {}
    if (typeof sentenceId !== 'string' || !sentences.some((sentence) => sentence.id === sentenceId)) {
      return res.status(400).json({ error: 'invalid_sentence' })
    }
    const id = await sessionId(req, res, store, options?.resolveLearner)
    await store.completeSentence(id, sentenceId)
    return res.json(await store.progress(id))
  })
  app.post('/api/progress/segmentation', async (req, res) => {
    const { sentenceId, positions } = req.body ?? {}
    if (typeof sentenceId !== 'string' || !Array.isArray(positions)) {
      return res.status(400).json({ error: 'invalid_segmentation' })
    }
    const result = analyzeSegmentation(sentenceId, positions)
    if (!result) return res.status(400).json({ error: 'invalid_segmentation' })
    const id = await sessionId(req, res, store, options?.resolveLearner)
    await store.addAttempt(id, sentenceId, result.correct, result.extra, result.total)
    return res.json({ result, progress: await store.progress(id) })
  })
  app.post('/api/exercises', async (req, res) => {
    const { lessonId, exerciseId, answer } = req.body ?? {}
    const lesson = lessons.find((item) => item.id === lessonId)
    const exercise = lesson?.exercises.find((item) => item.id === exerciseId)
    if (!lesson || !exercise) return res.status(400).json({ error: 'invalid_exercise' })
    let correct: boolean
    if (exercise.kind === 'choice' || exercise.kind === 'listen-choice') {
      if (!Number.isInteger(answer) || answer < 0 || answer >= exercise.options.length) return res.status(400).json({ error: 'invalid_answer' })
      correct = answer === exercise.correctIndex
    } else if (exercise.kind === 'order') {
      if (!Array.isArray(answer) || answer.length !== exercise.wordIds.length || new Set(answer).size !== answer.length ||
        answer.some((id) => typeof id !== 'string' || !exercise.wordIds.includes(id))) return res.status(400).json({ error: 'invalid_answer' })
      correct = [exercise.correctOrder, ...exercise.alternatives ?? []].some((order) => answer.every((id, index) => id === order[index]))
    } else {
      if (typeof answer !== 'string' || answer.length > 80 || !answer.trim()) return res.status(400).json({ error: 'invalid_answer' })
      const normalize = (value: string) => value.normalize('NFC').replace(/[\s\p{P}]/gu, '')
      correct = [exercise.answer, ...exercise.accept ?? []].some((accepted) => normalize(answer) === normalize(accepted))
    }
    const id = await sessionId(req, res, store, options?.resolveLearner)
    await store.addExerciseAttempt(id, lessonId, exerciseId, correct, lesson.exercises.length)
    return res.json({ correct, progress: await store.progress(id) })
  })
  app.get('/api/reviews/due', async (req, res) => {
    res.json({ wordIds: await store.dueWordIds(await sessionId(req, res, store, options?.resolveLearner)) })
  })
  app.post('/api/reviews', async (req, res) => {
    const { wordId, rating } = req.body ?? {}
    if (!knownWord(wordId) || !['again', 'good'].includes(rating)) {
      return res.status(400).json({ error: 'invalid_review' })
    }
    const id = await sessionId(req, res, store, options?.resolveLearner)
    if (!await store.rateReview(id, wordId, rating)) return res.status(409).json({ error: 'review_not_due' })
    return res.json({ wordIds: await store.dueWordIds(id), progress: await store.progress(id) })
  })

  app.post('/api/hsk-test', async (req, res) => {
    const { level, answers } = req.body ?? {}
    if (!Number.isInteger(level) || !Array.isArray(answers) || answers.length !== hskTestSize ||
      answers.some((item) => typeof item?.hanzi !== 'string' || typeof item?.answer !== 'string' || item.answer.length > 40 || !hasHskWord(level, item.hanzi)) ||
      new Set(answers.map((item) => item.hanzi)).size !== answers.length) return res.status(400).json({ error: 'invalid_test' })
    const score = answers.filter((item) => item.answer.normalize('NFC').replace(/[\s\p{P}]/gu, '') === item.hanzi).length
    const passed = score >= hskPassMark
    const id = await sessionId(req, res, store, options?.resolveLearner)
    await store.addExerciseAttempt(id, `hsk-test-${level}`, 'pass', passed, 1)
    return res.json({ score, passed, progress: await store.progress(id) })
  })
  app.use('/api', (_req, res) => res.status(404).json({ error: 'not_found' }))

  if (serveClient) {
    const dist = resolve(process.cwd(), 'dist')
    if (existsSync(dist)) {
      app.use(express.static(dist))
      app.use('/audio', (_req, res) => { res.status(404).end() })
      app.use((req, res, next) => {
        if (req.method !== 'GET') return next()
        return res.sendFile(resolve(dist, 'index.html'))
      })
    }
  }
  app.use((error: unknown, _req: Request, res: Response, next: (error: unknown) => void) => {
    if (res.headersSent) return next(error)
    const status = (error as { status?: number }).status ?? 500
    if (status >= 500) console.error(error)
    res.status(status).json({ error: status >= 500 ? 'server_error' : 'bad_request' })
  })
  return app
}
