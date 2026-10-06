import { randomBytes, randomUUID } from 'node:crypto'
import argon2 from 'argon2'
import type { Request, Response, Router } from 'express'
import { Router as makeRouter } from 'express'
import type { RedisClientType } from 'redis'
import type { PoolClient } from 'pg'
import type { createPostgresStore } from './postgres.ts'
import { hashToken } from './postgres.ts'

type Db = ReturnType<typeof createPostgresStore>
const token = () => randomBytes(32).toString('hex')
const authCookie = process.env.COOKIE_SECURE === 'true' ? '__Host-decoder_auth' : 'decoder_auth_dev'
const cookie = (req: Request, name: string) => req.headers.cookie?.split(';').map((part) => part.trim()).find((part) => part.startsWith(`${name}=`))?.slice(name.length + 1)
const passwordOptions = { type: argon2.argon2id as 2, memoryCost: 19456, timeCost: 2, parallelism: 1 }

export function createAccounts(db: Db, cache?: RedisClientType) {
  const router: Router = makeRouter()
  const setAuthCookie = (res: Response, value: string) => res.cookie(authCookie, value, { httpOnly: true, secure: process.env.COOKIE_SECURE === 'true', sameSite: 'lax', path: '/', maxAge: 30 * 86400000 })
  const clearAuthCookie = (res: Response) => res.clearCookie(authCookie, { httpOnly: true, secure: process.env.COOKIE_SECURE === 'true', sameSite: 'lax', path: '/' })
  async function limit(req: Request, res: Response, next: () => void) {
    if (!cache) return next()
    const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : ''
    for (const [key, limit] of [[`auth:account:${hashToken(email)}`, 15], [`auth:ip:${hashToken(req.ip ?? 'unknown')}`, 200]] as const) {
      const count = await cache.incr(key)
      if (count === 1) await cache.expire(key, 900)
      if (count > limit) return res.status(429).json({ error: 'rate_limited' })
    }
    next()
  }
  async function issue(res: Response, userId: string) {
    const value = token()
    await db.pool.query("INSERT INTO auth_sessions(token_hash,user_id,expires_at) VALUES($1,$2,now()+interval '30 days')", [hashToken(value), userId])
    setAuthCookie(res, value)
  }
  async function mergeGuest(client: PoolClient, guestToken: string | undefined, targetId: string) {
    if (!guestToken || !/^[a-f0-9]{48}$/.test(guestToken)) return
    const guest = (await client.query('SELECT learner_id FROM guest_sessions WHERE token_hash=$1 AND expires_at>now() FOR UPDATE', [hashToken(guestToken)])).rows[0]
    if (!guest || guest.learner_id === targetId) return
    const source = guest.learner_id as string
    for (const [table, column] of [['saved_words', 'word_id'], ['completed_sentences', 'sentence_id'], ['completed_lessons', 'lesson_id']] as const) {
      await client.query(`INSERT INTO ${table}(learner_id,${column}) SELECT $1,${column} FROM ${table} WHERE learner_id=$2 ON CONFLICT DO NOTHING`, [targetId, source])
    }
    await client.query('INSERT INTO learning_profiles(learner_id,level,target_hsk,target_date,daily_minutes,handwriting,explanation_locale) SELECT $1,level,target_hsk,target_date,daily_minutes,handwriting,explanation_locale FROM learning_profiles WHERE learner_id=$2 ON CONFLICT DO NOTHING', [targetId, source])
    await client.query('INSERT INTO review_items(learner_id,word_id,repetitions,interval_days,ease,due_at) SELECT $1,word_id,repetitions,interval_days,ease,due_at FROM review_items WHERE learner_id=$2 ON CONFLICT DO NOTHING', [targetId, source])
    await client.query('UPDATE segmentation_attempts SET learner_id=$1 WHERE learner_id=$2', [targetId, source])
    await client.query('UPDATE exercise_attempts SET learner_id=$1 WHERE learner_id=$2', [targetId, source])
    for (const table of ['saved_words', 'completed_sentences', 'completed_lessons', 'learning_profiles', 'review_items']) await client.query(`DELETE FROM ${table} WHERE learner_id=$1`, [source])
    await client.query('DELETE FROM guest_sessions WHERE learner_id=$1', [source])
    await client.query('DELETE FROM learners WHERE id=$1', [source])
  }
  router.get('/me', async (req, res) => {
    const value = cookie(req, authCookie)
    const user = value && await db.learnerFromAuth(value)
    res.json(user ? { email: user.email } : { email: null })
  })
  router.post('/register', limit, async (req, res) => {
    const { email, password, inviteCode } = req.body ?? {}
    const normalized = typeof email === 'string' ? email.trim().toLowerCase() : ''
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalized) || normalized.length > 254 || typeof password !== 'string' || password.length < 12 || password.length > 256) return res.status(400).json({ error: 'invalid_credentials' })
    if (process.env.REGISTRATION_MODE !== 'open' && (typeof inviteCode !== 'string' || !/^[a-f0-9]{32}$/.test(inviteCode))) return res.status(400).json({ error: 'invite_required' })
    const hash = await argon2.hash(password, passwordOptions)
    const client = await db.pool.connect()
    const userId = randomUUID(), learnerId = randomUUID()
    try {
      await client.query('BEGIN')
      if (process.env.REGISTRATION_MODE !== 'open') {
        const invite = await client.query('SELECT code_hash FROM signup_invites WHERE code_hash=$1 AND used_by IS NULL AND expires_at>now() FOR UPDATE', [hashToken(inviteCode)])
        if (!invite.rowCount) { await client.query('ROLLBACK'); return res.status(400).json({ error: 'invalid_invite' }) }
      }
      await client.query('INSERT INTO learners(id) VALUES($1)', [learnerId])
      await client.query('INSERT INTO users(id,email,password_hash,learner_id) VALUES($1,$2,$3,$4)', [userId, normalized, hash, learnerId])
      if (process.env.REGISTRATION_MODE !== 'open') await client.query('UPDATE signup_invites SET used_by=$2 WHERE code_hash=$1', [hashToken(inviteCode), userId])
      await mergeGuest(client, cookie(req, 'decoder_session'), learnerId)
      await client.query('COMMIT')
      await issue(res, userId)
      return res.status(201).json({ email: normalized })
    } catch (error) {
      await client.query('ROLLBACK').catch(() => {})
      if ((error as { code?: string }).code === '23505') return res.status(409).json({ error: 'account_exists' })
      throw error
    } finally { client.release() }
  })
  router.post('/login', limit, async (req, res) => {
    const { email, password } = req.body ?? {}
    const normalized = typeof email === 'string' ? email.trim().toLowerCase() : ''
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalized) || typeof password !== 'string' || password.length > 256) return res.status(400).json({ error: 'invalid_credentials' })
    const user = (await db.pool.query('SELECT id,password_hash,learner_id FROM users WHERE email=$1', [normalized])).rows[0]
    if (!user || !(await argon2.verify(user.password_hash, password))) return res.status(401).json({ error: 'invalid_credentials' })
    const client = await db.pool.connect()
    try { await client.query('BEGIN'); await mergeGuest(client, cookie(req, 'decoder_session'), user.learner_id); await client.query('COMMIT') }
    catch (error) { await client.query('ROLLBACK'); throw error } finally { client.release() }
    const old = cookie(req, authCookie)
    if (old) await db.pool.query('DELETE FROM auth_sessions WHERE token_hash=$1', [hashToken(old)])
    await issue(res, user.id)
    return res.json({ email: normalized })
  })
  router.post('/logout', async (req, res) => {
    const old = cookie(req, authCookie)
    if (old) await db.pool.query('DELETE FROM auth_sessions WHERE token_hash=$1', [hashToken(old)])
    clearAuthCookie(res)
    return res.json({ ok: true })
  })
  return { router, authCookie }
}
