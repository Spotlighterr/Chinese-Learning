import { randomUUID, createHash } from 'node:crypto'
import pg from 'pg'
import { lessons } from '../src/data/lessons.ts'
import type { LearningProfile, LearningStore, Progress } from './db.ts'
import { scheduleReview, type ReviewRating } from './review.ts'

const { Pool } = pg
export const hashToken = (token: string) => createHash('sha256').update(token).digest('hex')

export const schema = `
CREATE TABLE IF NOT EXISTS learners (id text PRIMARY KEY, created_at timestamptz NOT NULL DEFAULT now());
CREATE TABLE IF NOT EXISTS users (id uuid PRIMARY KEY, email text NOT NULL UNIQUE, password_hash text NOT NULL, learner_id text NOT NULL UNIQUE REFERENCES learners(id), created_at timestamptz NOT NULL DEFAULT now());
CREATE TABLE IF NOT EXISTS guest_sessions (token_hash text PRIMARY KEY, learner_id text NOT NULL REFERENCES learners(id), expires_at timestamptz NOT NULL);
CREATE TABLE IF NOT EXISTS auth_sessions (token_hash text PRIMARY KEY, user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE, expires_at timestamptz NOT NULL);
CREATE TABLE IF NOT EXISTS signup_invites (code_hash text PRIMARY KEY, expires_at timestamptz NOT NULL, used_by uuid REFERENCES users(id));
CREATE TABLE IF NOT EXISTS saved_words (learner_id text NOT NULL REFERENCES learners(id), word_id text NOT NULL, created_at timestamptz NOT NULL DEFAULT now(), PRIMARY KEY (learner_id, word_id));
CREATE TABLE IF NOT EXISTS completed_sentences (learner_id text NOT NULL REFERENCES learners(id), sentence_id text NOT NULL, completed_at timestamptz NOT NULL DEFAULT now(), PRIMARY KEY (learner_id, sentence_id));
CREATE TABLE IF NOT EXISTS segmentation_attempts (id bigserial PRIMARY KEY, learner_id text NOT NULL REFERENCES learners(id), sentence_id text NOT NULL, correct integer NOT NULL CHECK (correct >= 0), extra integer NOT NULL CHECK (extra >= 0), total integer NOT NULL CHECK (total >= 0), created_at timestamptz NOT NULL DEFAULT now());
CREATE TABLE IF NOT EXISTS learning_profiles (learner_id text PRIMARY KEY REFERENCES learners(id), level text NOT NULL, target_hsk integer NOT NULL, target_date text NOT NULL, daily_minutes integer NOT NULL, handwriting boolean NOT NULL, explanation_locale text NOT NULL, updated_at timestamptz NOT NULL DEFAULT now());
CREATE TABLE IF NOT EXISTS exercise_attempts (id bigserial PRIMARY KEY, learner_id text NOT NULL REFERENCES learners(id), lesson_id text NOT NULL, exercise_id text NOT NULL, correct boolean NOT NULL, created_at timestamptz NOT NULL DEFAULT now());
CREATE TABLE IF NOT EXISTS completed_lessons (learner_id text NOT NULL REFERENCES learners(id), lesson_id text NOT NULL, completed_at timestamptz NOT NULL DEFAULT now(), PRIMARY KEY (learner_id, lesson_id));
CREATE TABLE IF NOT EXISTS review_items (learner_id text NOT NULL REFERENCES learners(id), word_id text NOT NULL, repetitions integer NOT NULL DEFAULT 0, interval_days integer NOT NULL DEFAULT 0, ease double precision NOT NULL DEFAULT 2.5, due_at bigint NOT NULL, PRIMARY KEY (learner_id, word_id));
CREATE TABLE IF NOT EXISTS transfer_codes (code_hash text PRIMARY KEY, learner_id text NOT NULL REFERENCES learners(id) ON DELETE CASCADE, expires_at timestamptz NOT NULL);
CREATE TABLE IF NOT EXISTS password_resets (code_hash text PRIMARY KEY, user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE, expires_at timestamptz NOT NULL);
CREATE INDEX IF NOT EXISTS review_due_idx ON review_items (learner_id, due_at);
CREATE INDEX IF NOT EXISTS attempts_learner_idx ON segmentation_attempts (learner_id);
CREATE INDEX IF NOT EXISTS exercise_learner_idx ON exercise_attempts (learner_id);
`

export function createPostgresStore(connectionString: string) {
  const pool = new Pool({ connectionString, max: 10 })
  // An idle connection dropped by the server must not take the process down.
  pool.on('error', (error) => console.error('PostgreSQL connection error:', error.message))
  const init = () => pool.query(schema)
  const q = (sql: string, values: unknown[] = []) => pool.query(sql, values)
  const store: LearningStore = {
    async hasSession(token) {
      return (await q('SELECT 1 FROM guest_sessions WHERE token_hash=$1 AND expires_at>now()', [hashToken(token)])).rowCount === 1
    },
    async createSession(token) {
      const learnerId = randomUUID()
      const client = await pool.connect()
      try {
        await client.query('BEGIN')
        await client.query('INSERT INTO learners(id) VALUES ($1)', [learnerId])
        await client.query("INSERT INTO guest_sessions(token_hash,learner_id,expires_at) VALUES ($1,$2,now()+interval '365 days')", [hashToken(token), learnerId])
        await client.query('COMMIT')
      } catch (error) { await client.query('ROLLBACK'); throw error } finally { client.release() }
    },
    async progress(id): Promise<Progress> {
      const [sentences, words, attempts, passed, exerciseCount, dueCount, profile] = await Promise.all([
        q('SELECT sentence_id FROM completed_sentences WHERE learner_id=$1', [id]),
        q('SELECT word_id FROM saved_words WHERE learner_id=$1', [id]),
        q('SELECT sentence_id,correct,extra,total FROM segmentation_attempts WHERE learner_id=$1', [id]),
        q('SELECT DISTINCT lesson_id,exercise_id FROM exercise_attempts WHERE learner_id=$1 AND correct=true', [id]),
        q('SELECT COUNT(*)::int AS n FROM exercise_attempts WHERE learner_id=$1', [id]),
        q('SELECT COUNT(*)::int AS n FROM review_items WHERE learner_id=$1 AND due_at<=$2', [id, Date.now()]),
        store.profile(id),
      ])
      const bestBySentence: Progress['bestBySentence'] = {}
      for (const row of attempts.rows) {
        const candidate = { correct: row.correct, extra: row.extra, total: row.total }
        const previous = bestBySentence[row.sentence_id]
        if (!previous || candidate.correct - candidate.extra > previous.correct - previous.extra) bestBySentence[row.sentence_id] = candidate
      }
      const passedExerciseIdsByLesson: Progress['passedExerciseIdsByLesson'] = {}
      for (const row of passed.rows) (passedExerciseIdsByLesson[row.lesson_id] ??= []).push(row.exercise_id)
      const completedLessonIds = lessons.filter((lesson) => lesson.exercises.every((exercise) => passedExerciseIdsByLesson[lesson.id]?.includes(exercise.id))).map((lesson) => lesson.id)
      return { completedSentenceIds: sentences.rows.map((r) => r.sentence_id), savedWordIds: words.rows.map((r) => r.word_id), attemptsCount: attempts.rowCount ?? 0, bestBySentence, profile, completedLessonIds, passedExerciseIdsByLesson, exerciseAttemptsCount: exerciseCount.rows[0].n, dueReviewCount: dueCount.rows[0].n }
    },
    async profile(id) {
      const row = (await q('SELECT * FROM learning_profiles WHERE learner_id=$1', [id])).rows[0]
      return row ? { level: row.level, targetHsk: row.target_hsk, targetDate: row.target_date, dailyMinutes: row.daily_minutes, handwriting: row.handwriting, explanationLocale: row.explanation_locale } as LearningProfile : null
    },
    async saveProfile(id, p) {
      await q(`INSERT INTO learning_profiles(learner_id,level,target_hsk,target_date,daily_minutes,handwriting,explanation_locale) VALUES($1,$2,$3,$4,$5,$6,$7)
        ON CONFLICT(learner_id) DO UPDATE SET level=$2,target_hsk=$3,target_date=$4,daily_minutes=$5,handwriting=$6,explanation_locale=$7,updated_at=now()`, [id, p.level, p.targetHsk, p.targetDate, p.dailyMinutes, p.handwriting, p.explanationLocale])
    },
    async setWord(id, wordId, saved) {
      const client = await pool.connect()
      try {
        await client.query('BEGIN')
        if (saved) {
          await client.query('INSERT INTO saved_words(learner_id,word_id) VALUES($1,$2) ON CONFLICT DO NOTHING', [id, wordId])
          await client.query('INSERT INTO review_items(learner_id,word_id,due_at) VALUES($1,$2,$3) ON CONFLICT DO NOTHING', [id, wordId, Date.now()])
        } else {
          await client.query('DELETE FROM review_items WHERE learner_id=$1 AND word_id=$2', [id, wordId])
          await client.query('DELETE FROM saved_words WHERE learner_id=$1 AND word_id=$2', [id, wordId])
        }
        await client.query('COMMIT')
      } catch (error) { await client.query('ROLLBACK'); throw error } finally { client.release() }
    },
    async completeSentence(id, sentenceId) { await q('INSERT INTO completed_sentences(learner_id,sentence_id) VALUES($1,$2) ON CONFLICT DO NOTHING', [id, sentenceId]) },
    async addAttempt(id, sentenceId, correct, extra, total) { await q('INSERT INTO segmentation_attempts(learner_id,sentence_id,correct,extra,total) VALUES($1,$2,$3,$4,$5)', [id, sentenceId, correct, extra, total]) },
    async addExerciseAttempt(id, lessonId, exerciseId, correct, exerciseCount) {
      const client = await pool.connect()
      try {
        await client.query('BEGIN')
        await client.query('INSERT INTO exercise_attempts(learner_id,lesson_id,exercise_id,correct) VALUES($1,$2,$3,$4)', [id, lessonId, exerciseId, correct])
        const passed = await client.query('SELECT COUNT(DISTINCT exercise_id)::int AS n FROM exercise_attempts WHERE learner_id=$1 AND lesson_id=$2 AND correct=true', [id, lessonId])
        if (passed.rows[0].n >= exerciseCount) await client.query('INSERT INTO completed_lessons(learner_id,lesson_id) VALUES($1,$2) ON CONFLICT DO NOTHING', [id, lessonId])
        await client.query('COMMIT')
      } catch (error) { await client.query('ROLLBACK'); throw error } finally { client.release() }
    },
    async dueWordIds(id) { return (await q('SELECT word_id FROM review_items WHERE learner_id=$1 AND due_at<=$2 ORDER BY due_at', [id, Date.now()])).rows.map((r) => r.word_id) },
    async rateReview(id, wordId, rating: ReviewRating) {
      const client = await pool.connect()
      try {
        await client.query('BEGIN')
        const row = (await client.query('SELECT * FROM review_items WHERE learner_id=$1 AND word_id=$2 FOR UPDATE', [id, wordId])).rows[0]
        if (!row || Number(row.due_at) > Date.now()) { await client.query('ROLLBACK'); return false }
        const next = scheduleReview({ repetitions: row.repetitions, intervalDays: row.interval_days, ease: row.ease, dueAt: Number(row.due_at) }, rating)
        await client.query('UPDATE review_items SET repetitions=$3,interval_days=$4,ease=$5,due_at=$6 WHERE learner_id=$1 AND word_id=$2', [id, wordId, next.repetitions, next.intervalDays, next.ease, next.dueAt])
        await client.query('COMMIT')
        return true
      } catch (error) { await client.query('ROLLBACK'); throw error } finally { client.release() }
    },
  }
  async function learnerFromGuest(token: string) {
    return (await q('SELECT learner_id FROM guest_sessions WHERE token_hash=$1 AND expires_at>now()', [hashToken(token)])).rows[0]?.learner_id as string | undefined
  }
  async function learnerFromAuth(token: string) {
    const row = (await q('SELECT u.learner_id,u.id,u.email FROM auth_sessions s JOIN users u ON u.id=s.user_id WHERE s.token_hash=$1 AND s.expires_at>now()', [hashToken(token)])).rows[0]
    return row as { learner_id: string; id: string; email: string } | undefined
  }
  async function purgeExpired() {
    await q('DELETE FROM auth_sessions WHERE expires_at<now()')
    await q('DELETE FROM transfer_codes WHERE expires_at<now()')
    await q('DELETE FROM password_resets WHERE expires_at<now()')
    await q('DELETE FROM signup_invites WHERE used_by IS NULL AND expires_at<now()')
  }
  return { pool, init, store, learnerFromGuest, learnerFromAuth, purgeExpired }
}
