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
  // Verified against when the email is unknown, so both cases take the same time.
  const decoyHash = argon2.hash(token(), passwordOptions)
  async function limit(req: Request, res: Response, next: () => void) {
    if (!cache) return next()
    const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : ''
    const keys: [string, number][] = [[`auth:ip:${hashToken(req.ip ?? 'unknown')}`, 200]]
    if (email) keys.push([`auth:account:${hashToken(email)}`, 15])
    for (const [key, limit] of keys) {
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
  async function mergeLearner(client: PoolClient, source: string, targetId: string) {
    if (source === targetId) return
    for (const [table, column] of [['saved_words', 'word_id'], ['completed_sentences', 'sentence_id'], ['completed_lessons', 'lesson_id']] as const) {
      await client.query(`INSERT INTO ${table}(learner_id,${column}) SELECT $1,${column} FROM ${table} WHERE learner_id=$2 ON CONFLICT DO NOTHING`, [targetId, source])
    }
    await client.query('INSERT INTO learning_profiles(learner_id,level,target_hsk,target_date,daily_minutes,handwriting,explanation_locale) SELECT $1,level,target_hsk,target_date,daily_minutes,handwriting,explanation_locale FROM learning_profiles WHERE learner_id=$2 ON CONFLICT DO NOTHING', [targetId, source])
    // For a word reviewed on both sides, keep the schedule with more successful repetitions.
    await client.query(`INSERT INTO review_items(learner_id,word_id,repetitions,interval_days,ease,due_at) SELECT $1,word_id,repetitions,interval_days,ease,due_at FROM review_items WHERE learner_id=$2
      ON CONFLICT(learner_id,word_id) DO UPDATE SET repetitions=excluded.repetitions,interval_days=excluded.interval_days,ease=excluded.ease,due_at=excluded.due_at WHERE excluded.repetitions>review_items.repetitions`, [targetId, source])
    await client.query('UPDATE segmentation_attempts SET learner_id=$1 WHERE learner_id=$2', [targetId, source])
    await client.query('UPDATE exercise_attempts SET learner_id=$1 WHERE learner_id=$2', [targetId, source])
    await deleteLearner(client, source)
  }
  async function deleteLearner(client: PoolClient, learnerId: string) {
    for (const table of ['saved_words', 'completed_sentences', 'completed_lessons', 'learning_profiles', 'review_items', 'segmentation_attempts', 'exercise_attempts', 'guest_sessions']) await client.query(`DELETE FROM ${table} WHERE learner_id=$1`, [learnerId])
    await client.query('DELETE FROM learners WHERE id=$1', [learnerId])
  }
  async function mergeGuest(client: PoolClient, guestToken: string | undefined, targetId: string) {
    if (!guestToken || !/^[a-f0-9]{48}$/.test(guestToken)) return
    const guest = (await client.query('SELECT learner_id FROM guest_sessions WHERE token_hash=$1 AND expires_at>now() FOR UPDATE', [hashToken(guestToken)])).rows[0]
    if (guest) await mergeLearner(client, guest.learner_id as string, targetId)
  }
  async function transaction<T>(work: (client: PoolClient) => Promise<T>): Promise<T> {
    const client = await db.pool.connect()
    try {
      await client.query('BEGIN')
      const result = await work(client)
      await client.query('COMMIT')
      return result
    } catch (error) {
      await client.query('ROLLBACK').catch(() => {})
      throw error
    } finally { client.release() }
  }
  async function signedIn(req: Request, res: Response) {
    const value = cookie(req, authCookie)
    const user = value ? await db.learnerFromAuth(value) : undefined
    if (!user) res.status(401).json({ error: 'not_signed_in' })
    return user
  }
  const validPassword = (value: unknown): value is string => typeof value === 'string' && value.length >= 12 && value.length <= 256
  async function passwordMatches(userId: string, password: unknown) {
    if (typeof password !== 'string' || password.length > 256) return false
    const row = (await db.pool.query('SELECT password_hash FROM users WHERE id=$1', [userId])).rows[0]
    return Boolean(row) && argon2.verify(row.password_hash, password)
  }
  router.get('/me', async (req, res) => {
    const value = cookie(req, authCookie)
    const user = value && await db.learnerFromAuth(value)
    res.json({ email: user ? user.email : null, origin: process.env.APP_ORIGIN })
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
    const matches = await argon2.verify(user?.password_hash ?? await decoyHash, password)
    if (!user || !matches) return res.status(401).json({ error: 'invalid_credentials' })
    await transaction((client) => mergeGuest(client, cookie(req, 'decoder_session'), user.learner_id))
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
  router.post('/logout-all', async (req, res) => {
    const user = await signedIn(req, res)
    if (!user) return
    await db.pool.query('DELETE FROM auth_sessions WHERE user_id=$1', [user.id])
    clearAuthCookie(res)
    return res.json({ ok: true })
  })
  router.post('/password', limit, async (req, res) => {
    const user = await signedIn(req, res)
    if (!user) return
    const { currentPassword, newPassword } = req.body ?? {}
    if (!validPassword(newPassword)) return res.status(400).json({ error: 'invalid_credentials' })
    if (!await passwordMatches(user.id, currentPassword)) return res.status(401).json({ error: 'invalid_credentials' })
    const hash = await argon2.hash(newPassword, passwordOptions)
    await transaction(async (client) => {
      await client.query('UPDATE users SET password_hash=$2 WHERE id=$1', [user.id, hash])
      await client.query('DELETE FROM auth_sessions WHERE user_id=$1', [user.id])
    })
    await issue(res, user.id)
    return res.json({ ok: true })
  })
  // The code comes from an operator (npm run reset-password); there is no email provider yet.
  router.post('/reset', limit, async (req, res) => {
    const { code, password } = req.body ?? {}
    if (typeof code !== 'string' || !/^[a-f0-9]{32}$/.test(code) || !validPassword(password)) return res.status(400).json({ error: 'invalid_reset' })
    const hash = await argon2.hash(password, passwordOptions)
    const done = await transaction(async (client) => {
      const row = (await client.query('DELETE FROM password_resets WHERE code_hash=$1 AND expires_at>now() RETURNING user_id', [hashToken(code)])).rows[0]
      if (!row) return false
      await client.query('UPDATE users SET password_hash=$2 WHERE id=$1', [row.user_id, hash])
      await client.query('DELETE FROM auth_sessions WHERE user_id=$1', [row.user_id])
      return true
    })
    return done ? res.json({ ok: true }) : res.status(400).json({ error: 'invalid_reset' })
  })
  router.get('/export', async (req, res) => {
    const user = await signedIn(req, res)
    if (!user) return
    const data: Record<string, unknown> = { email: user.email }
    for (const table of ['learning_profiles', 'saved_words', 'completed_sentences', 'completed_lessons', 'segmentation_attempts', 'exercise_attempts', 'review_items']) {
      data[table] = (await db.pool.query(`SELECT * FROM ${table} WHERE learner_id=$1`, [user.learner_id])).rows.map(({ learner_id: _, ...row }) => row)
    }
    res.attachment('chinese-decoder-export.json')
    return res.json(data)
  })
  router.post('/delete', limit, async (req, res) => {
    const user = await signedIn(req, res)
    if (!user) return
    if (!await passwordMatches(user.id, req.body?.password)) return res.status(401).json({ error: 'invalid_credentials' })
    await transaction(async (client) => {
      await client.query('DELETE FROM signup_invites WHERE used_by=$1', [user.id])
      await client.query('DELETE FROM users WHERE id=$1', [user.id])
      await deleteLearner(client, user.learner_id)
    })
    clearAuthCookie(res)
    return res.json({ ok: true })
  })
  // Moves guest progress between hosts that cannot share a cookie (old HTTP address to HTTPS).
  router.post('/transfer-code', limit, async (req, res) => {
    const guest = cookie(req, 'decoder_session')
    const learner = guest ? await db.learnerFromGuest(guest) : undefined
    if (!learner) return res.status(404).json({ error: 'no_guest_progress' })
    const code = randomBytes(8).toString('hex')
    await db.pool.query("INSERT INTO transfer_codes(code_hash,learner_id,expires_at) VALUES($1,$2,now()+interval '15 minutes')", [hashToken(code), learner])
    return res.json({ code })
  })
  router.post('/claim', limit, async (req, res) => {
    const user = await signedIn(req, res)
    if (!user) return
    const { code } = req.body ?? {}
    if (typeof code !== 'string' || !/^[a-f0-9]{16}$/.test(code)) return res.status(400).json({ error: 'invalid_code' })
    const claimed = await transaction(async (client) => {
      const row = (await client.query('DELETE FROM transfer_codes WHERE code_hash=$1 AND expires_at>now() RETURNING learner_id', [hashToken(code)])).rows[0]
      if (!row) return false
      await mergeLearner(client, row.learner_id, user.learner_id)
      return true
    })
    return claimed ? res.json({ ok: true }) : res.status(400).json({ error: 'invalid_code' })
  })
  return { router, authCookie }
}
