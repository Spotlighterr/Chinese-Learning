import assert from 'node:assert/strict'
import { once } from 'node:events'
import { test } from 'node:test'
import { createApp } from './app.ts'
import { createStore } from './db.ts'
import type { Progress } from './db.ts'
import { pitchContour, pitchMatch } from '../src/pitch.ts'
import { contentMatch } from '../src/speaking-score.ts'
import { characters, components, phoneticFamilies, sentenceHanzi, sentences, words } from '../src/data/curriculum.ts'
import { buildPractice, hskSizes, type HskExample, type HskWord } from '../src/data/hsk.ts'
import level1 from '../src/data/hsk/level-1.json' with { type: 'json' }
import level2 from '../src/data/hsk/level-2.json' with { type: 'json' }
import level3 from '../src/data/hsk/level-3.json' with { type: 'json' }
import level4 from '../src/data/hsk/level-4.json' with { type: 'json' }
import level5 from '../src/data/hsk/level-5.json' with { type: 'json' }
import level6 from '../src/data/hsk/level-6.json' with { type: 'json' }
import examples from '../src/data/hsk/examples.json' with { type: 'json' }
import { levelPatterns } from '../src/data/grammar-hsk.ts'
import { grammarPatterns } from '../src/data/grammar.ts'
import { hanViet } from '../src/data/hanviet.ts'
import { lessons } from '../src/data/lessons.ts'
import { courseLessonIds, courseUnits } from '../src/data/course.ts'

const json = <T>(response: Response) => response.json() as Promise<T>

test('course content has complete references and translations', () => {
  assert.equal(new Set(courseLessonIds).size, courseLessonIds.length)
  assert.deepEqual(new Set(courseLessonIds), new Set(lessons.map((lesson) => lesson.id)))
  assert.equal(new Set(courseUnits.map((unit) => unit.id)).size, courseUnits.length)
  const sentenceIds = new Set(sentences.map((sentence) => sentence.id))
  assert.equal(sentenceIds.size, sentences.length)
  assert.equal(sentenceHanzi(sentences.find((sentence) => sentence.id === 'ask-name')!), '你叫什么名字？')
  for (const sentence of sentences) {
    assert.ok(words[sentence.focusWordId], sentence.id)
    for (const id of sentence.tokens) assert.ok(words[id], `${sentence.id}: ${id}`)
    for (const locale of ['vi-VN', 'en-US'] as const) {
      assert.ok(sentence.translation[locale].trim(), sentence.id)
      assert.ok(sentence.insight[locale].trim(), sentence.id)
    }
  }
  for (const word of Object.values(words)) {
    for (const char of word.hanzi) assert.ok(characters[char], `${word.hanzi}: ${char}`)
    for (const locale of ['vi-VN', 'en-US'] as const) assert.ok(word.meaning[locale].trim(), word.hanzi)
  }
  const exerciseIds = new Set<string>()
  for (const lesson of lessons) {
    if (lesson.sentenceId) assert.ok(sentenceIds.has(lesson.sentenceId), lesson.id)
    for (const exercise of lesson.exercises) {
      if (exercise.kind === 'listen-choice') assert.ok(exercise.say || lesson.sentenceId, exercise.id)
      if (exercise.kind === 'order') for (const order of [exercise.correctOrder, ...exercise.alternatives ?? []]) assert.deepEqual([...order].sort(), [...exercise.wordIds].sort(), exercise.id)
    }
    assert.ok(lesson.exercises.length, lesson.id)
    for (const locale of ['vi-VN', 'en-US'] as const) assert.ok(lesson.title[locale].trim(), lesson.id)
    for (const exercise of lesson.exercises) {
      assert.ok(!exerciseIds.has(exercise.id), exercise.id)
      exerciseIds.add(exercise.id)
      for (const locale of ['vi-VN', 'en-US'] as const) {
        assert.ok(exercise.prompt[locale].trim(), exercise.id)
        assert.ok(exercise.explanation[locale].trim(), exercise.id)
      }
      if (exercise.kind === 'choice' || exercise.kind === 'listen-choice') {
        assert.ok(exercise.correctIndex >= 0 && exercise.correctIndex < exercise.options.length, exercise.id)
        for (const option of exercise.options) for (const locale of ['vi-VN', 'en-US'] as const) assert.ok(option[locale].trim(), exercise.id)
      }
      if (exercise.kind === 'order') assert.deepEqual(new Set(exercise.wordIds), new Set(exercise.correctOrder), exercise.id)
      if (exercise.kind === 'input') assert.ok(exercise.answer.trim(), exercise.id)
    }
  }
})

test('reference material points at real content', () => {
  for (const pattern of grammarPatterns) for (const id of pattern.sentenceIds) assert.ok(sentences.some((sentence) => sentence.id === id), `${pattern.id}: ${id}`)
  for (const id of Object.keys(hanViet)) assert.ok(words[id], id)
  for (const family of Object.values(phoneticFamilies)) for (const member of family.members) assert.ok(characters[member], member)
  for (const character of Object.values(characters)) for (const part of character.components ?? []) assert.ok(components[part.component], `${character.hanzi}: ${part.component}`)
  for (const sentence of sentences) assert.ok(sentence.tokens.includes(sentence.focusWordId), sentence.id)
  for (const word of Object.values(words)) assert.ok(word.hanzi && word.pinyin, word.id)
})

test('every HSK level has words with Pinyin and Vietnamese meanings', () => {
  const levels = [level1, level2, level3, level4, level5, level6]
  assert.deepEqual(levels.map((list) => list.length), hskSizes)
  const all = levels.flat()
  assert.equal(new Set(all.map((word) => word.hanzi)).size, all.length)
  for (const word of all) assert.ok(word.pinyin && word.vi.trim() && word.en.trim(), word.hanzi)
  for (let level = 1; level <= 6; level++) assert.ok(examples.some((item) => item.level === level), `examples ${level}`)
})

test('grammar covers every HSK level', () => {
  for (let level = 2; level <= 6; level++) assert.ok(levelPatterns.filter((item) => item.level === level).length >= 8, `level ${level}`)
  for (const item of levelPatterns) assert.ok(item.vi && item.en && item.example && item.pinyin && item.translation, item.pattern)
  assert.equal(new Set(levelPatterns.map((item) => item.pattern)).size, levelPatterns.length)
})

test('sentence practice has one right answer at every level', () => {
  const lists = [level1, level2, level3, level4, level5, level6] as HskWord[][]
  for (let level = 1; level <= 6; level++) {
    const lexicon = new Map(lists.slice(0, level).flat().map((word) => [word.hanzi, word]))
    const questions = buildPractice((examples as HskExample[]).filter((item) => item.level === level), lexicon, lists[level - 1], true)
    assert.ok(questions.length >= 8, `level ${level}: ${questions.length}`)
    for (const question of questions) {
      assert.equal(new Set(question.options).size, 4)
      assert.equal(question.options.filter((option) => option === question.answer).length, 1)
      if (question.kind === 'cloze') assert.ok(question.example.hanzi.includes(question.answer))
    }
  }
})

// A voiced tone whose frequency glides from one pitch to another.
function glide(from: number, to: number, seconds = 0.5, rate = 22050): Float32Array {
  const samples = new Float32Array(Math.round(seconds * rate))
  let phase = 0
  for (let i = 0; i < samples.length; i++) {
    phase += 2 * Math.PI * (from + (to - from) * i / samples.length) / rate
    samples[i] = 0.5 * Math.sin(phase) + 0.2 * Math.sin(2 * phase)
  }
  return samples
}

test('pitch match follows the contour, not the voice register', () => {
  const rising = pitchContour(glide(180, 280), 22050)
  assert.ok(pitchMatch(rising, pitchContour(glide(100, 155, 0.7), 22050))! >= 90)
  assert.ok(pitchMatch(rising, pitchContour(glide(280, 160), 22050))! < 30)
  assert.equal(pitchMatch(rising, pitchContour(new Float32Array(11025), 22050)), null)
})

test('speech content score compares recognized Hanzi and ignores punctuation', () => {
  assert.equal(contentMatch('请你喝水。', '请你喝水'), 100)
  assert.equal(contentMatch('请你喝水。', '请喝水'), 75)
  assert.equal(contentMatch('请你喝水。', ''), null)
})

test('anonymous learner progress persists across API requests and segmentation is scored on the server', async () => {
  const store = createStore(':memory:')
  const server = createApp(store).listen(0, '127.0.0.1')
  await once(server, 'listening')
  const address = server.address()
  assert.ok(address && typeof address !== 'string')
  const base = `http://127.0.0.1:${address.port}`

  try {
    const initialResponse = await fetch(`${base}/api/progress`)
    assert.equal(initialResponse.status, 200)
    const cookie = initialResponse.headers.get('set-cookie')?.split(';')[0]
    assert.ok(cookie?.startsWith('decoder_session='))
    assert.deepEqual(await initialResponse.json(), {
      completedSentenceIds: [], savedWordIds: [], attemptsCount: 0, bestBySentence: {},
      profile: null, completedLessonIds: [], passedExerciseIdsByLesson: {}, exerciseAttemptsCount: 0, dueReviewCount: 0,
    })

    const post = (path: string, body: object) => fetch(`${base}${path}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Cookie: cookie },
      body: JSON.stringify(body),
    })

    const savedResponse = await post('/api/progress/words', { wordId: 'xuexiao', saved: true })
    assert.equal(savedResponse.status, 200)
    assert.deepEqual((await json<Progress>(savedResponse)).savedWordIds, ['xuexiao'])
    const dueResponse = await fetch(`${base}/api/reviews/due`, { headers: { Cookie: cookie } })
    assert.deepEqual(await dueResponse.json(), { wordIds: ['xuexiao'] })
    const reviewResponse = await post('/api/reviews', { wordId: 'xuexiao', rating: 'good' })
    assert.equal(reviewResponse.status, 200)
    assert.deepEqual((await json<{ wordIds: string[] }>(reviewResponse)).wordIds, [])

    const profile = { level: 'new', targetHsk: 1, targetDate: '2027-01-01', dailyMinutes: 30, handwriting: false, explanationLocale: 'vi-VN' }
    const profileResponse = await post('/api/profile', profile)
    assert.equal(profileResponse.status, 200)
    assert.deepEqual((await json<Progress>(profileResponse)).profile, profile)
    assert.equal((await post('/api/profile', { ...profile, dailyMinutes: 0 })).status, 400)

    for (const [exerciseId, answer] of [['school-meaning', 0], ['study-pinyin', 1], ['water-order', ['qing', 'ni', 'he', 'shui']]] as const) {
      const response = await post('/api/exercises', { lessonId: 'see-words', exerciseId, answer })
      assert.equal(response.status, 200)
      assert.equal((await json<{ correct: boolean }>(response)).correct, true)
    }
    assert.equal((await post('/api/exercises', { lessonId: 'first-greeting', exerciseId: 'hello-type', answer: 7 })).status, 400)
    const wrongInput = await post('/api/exercises', { lessonId: 'first-greeting', exerciseId: 'hello-type', answer: '你好们' })
    assert.equal((await json<{ correct: boolean }>(wrongInput)).correct, false)
    const typedResponse = await post('/api/exercises', { lessonId: 'first-greeting', exerciseId: 'hello-type', answer: '你 好。' })
    assert.equal((await json<{ correct: boolean }>(typedResponse)).correct, true)
    assert.equal((await post('/api/exercises', { lessonId: 'first-greeting', exerciseId: 'hello-listen', answer: 'hello' })).status, 400)
    const listeningResponse = await post('/api/exercises', { lessonId: 'first-greeting', exerciseId: 'hello-listen', answer: 0 })
    assert.equal((await json<{ correct: boolean }>(listeningResponse)).correct, true)
    const greetingResponse = await post('/api/exercises', { lessonId: 'first-greeting', exerciseId: 'hello-meaning', answer: 0 })
    assert.equal((await json<{ correct: boolean }>(greetingResponse)).correct, true)

    const completedResponse = await post('/api/progress/sentences', { sentenceId: 'school' })
    assert.equal(completedResponse.status, 200)
    assert.deepEqual((await json<Progress>(completedResponse)).completedSentenceIds, ['school'])

    const attemptResponse = await post('/api/progress/segmentation', { sentenceId: 'water', positions: [1, 3] })
    assert.equal(attemptResponse.status, 200)
    const attempt = await json<{ result: unknown }>(attemptResponse)
    assert.deepEqual(attempt.result, { correct: 2, extra: 0, missing: 1, total: 3, perfect: false, expected: [1, 2, 3] })

    const perfectResponse = await post('/api/progress/segmentation', { sentenceId: 'water', positions: [1, 2, 3] })
    assert.equal((await json<{ result: { perfect: boolean } }>(perfectResponse)).result.perfect, true)

    const reloadedResponse = await fetch(`${base}/api/progress`, { headers: { Cookie: cookie } })
    const reloaded = await json<Progress>(reloadedResponse)
    assert.deepEqual(reloaded.savedWordIds, ['xuexiao'])
    assert.deepEqual(reloaded.completedSentenceIds, ['school'])
    assert.equal(reloaded.attemptsCount, 2)
    assert.deepEqual(reloaded.bestBySentence.water, { correct: 3, extra: 0, total: 3 })
    assert.deepEqual(reloaded.completedLessonIds, ['first-greeting', 'see-words'])
    assert.deepEqual(reloaded.passedExerciseIdsByLesson['see-words'], ['school-meaning', 'study-pinyin', 'water-order'])
    assert.deepEqual(reloaded.passedExerciseIdsByLesson['first-greeting'], ['hello-type', 'hello-listen', 'hello-meaning'])
    assert.equal(reloaded.exerciseAttemptsCount, 7)

    assert.equal((await post('/api/progress/words', { wordId: 'h1:爱', saved: true })).status, 200)
    assert.equal((await post('/api/progress/words', { wordId: 'h1:不存在', saved: true })).status, 400)
    const answers = level1.slice(0, 20).map((word, index) => ({ hanzi: word.hanzi, answer: index < 16 ? word.hanzi : 'x' }))
    const tested = await json<{ score: number; passed: boolean; progress: Progress }>(await post('/api/hsk-test', { level: 1, answers }))
    assert.equal(tested.score, 16)
    assert.equal(tested.passed, true)
    assert.deepEqual(tested.progress.passedExerciseIdsByLesson['hsk-test-1'], ['pass'])
    assert.equal((await post('/api/hsk-test', { level: 1, answers: answers.slice(1) })).status, 400)
    assert.equal((await post('/api/hsk-test', { level: 2, answers })).status, 400)

    const invalidResponse = await post('/api/progress/words', { wordId: 'not-seed-content', saved: true })
    assert.equal(invalidResponse.status, 400)
  } finally {
    await new Promise<void>((resolve, reject) => server.close((error) => error ? reject(error) : resolve()))
    store.close()
  }
})
