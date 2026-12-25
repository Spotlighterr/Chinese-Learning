import assert from 'node:assert/strict'
import { randomBytes } from 'node:crypto'
import { once } from 'node:events'
import { spawnSync } from 'node:child_process'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { test } from 'node:test'
import { createClient } from 'redis'
import { createApp } from './app.ts'
import { createAccounts } from './accounts.ts'
import { createStore } from './db.ts'
import { createPostgresStore, hashToken } from './postgres.ts'

test('PostgreSQL account claims guest learning and survives a new login', { skip: !process.env.TEST_DATABASE_URL }, async () => {
  process.env.APP_ORIGIN = 'http://127.0.0.1:4000'
  const db = createPostgresStore(process.env.TEST_DATABASE_URL!)
  await db.init()
  const cache = process.env.TEST_VALKEY_URL ? createClient({ url: process.env.TEST_VALKEY_URL }) : undefined
  await cache?.connect()
  const accounts = createAccounts(db, cache as Parameters<typeof createAccounts>[1])
  const app = createApp(db.store, false, { accountsRouter: accounts.router, resolveLearner: async (token, kind) => kind === 'auth' ? (await db.learnerFromAuth(token))?.learner_id : db.learnerFromGuest(token) })
  const server = app.listen(0, '127.0.0.1')
  await once(server, 'listening')
  const address = server.address()
  assert.ok(address && typeof address !== 'string')
  const base = `http://127.0.0.1:${address.port}`
  const email = `learner-${randomBytes(5).toString('hex')}@example.test`
  const invite = randomBytes(16).toString('hex')
  await db.pool.query("INSERT INTO signup_invites(code_hash,expires_at) VALUES($1,now()+interval '1 day')", [hashToken(invite)])
  const post = (path: string, body: object, cookie = '', origin = process.env.APP_ORIGIN!) => fetch(`${base}${path}`, { method: 'POST', headers: { Origin: origin, Cookie: cookie, 'Content-Type': 'application/json' }, body: JSON.stringify(body) })
  try {
    const guest = await fetch(`${base}/api/progress`)
    const guestCookie = guest.headers.get('set-cookie')?.split(';')[0]
    assert.ok(guestCookie?.startsWith('decoder_session='))
    assert.equal((await post('/api/progress/words', { wordId: 'xuexiao', saved: true }, guestCookie, 'https://evil.test')).status, 403)
    assert.equal((await post('/api/progress/words', { wordId: 'xuexiao', saved: true }, guestCookie)).status, 200)
    const registered = await post('/api/account/register', { email, password: 'very-long-password-123', inviteCode: invite }, guestCookie)
    assert.equal(registered.status, 201)
    const authCookie = registered.headers.get('set-cookie')?.split(';')[0]
    assert.ok(authCookie?.startsWith('decoder_auth_dev='))
    const claimed = await fetch(`${base}/api/progress`, { headers: { Cookie: authCookie } })
    assert.deepEqual((await claimed.json() as { savedWordIds: string[] }).savedWordIds, ['xuexiao'])
    assert.equal((await post('/api/account/logout', {}, authCookie)).status, 200)
    const loggedIn = await post('/api/account/login', { email, password: 'very-long-password-123' })
    assert.equal(loggedIn.status, 200)
    const newCookie = loggedIn.headers.get('set-cookie')?.split(';')[0]
    assert.ok(newCookie && newCookie !== authCookie)
    assert.deepEqual((await (await fetch(`${base}/api/progress`, { headers: { Cookie: newCookie } })).json() as { savedWordIds: string[] }).savedWordIds, ['xuexiao'])

    const sessionCookie = newCookie
    const secondGuest = (await fetch(`${base}/api/progress`)).headers.get('set-cookie')?.split(';')[0]!
    await post('/api/progress/sentences', { sentenceId: 'school' }, secondGuest)
    const { code } = await (await post('/api/account/transfer-code', {}, secondGuest)).json() as { code: string }
    assert.equal((await post('/api/account/claim', { code }, sessionCookie)).status, 200)
    assert.equal((await post('/api/account/claim', { code }, sessionCookie)).status, 400)
    const exported = await (await fetch(`${base}/api/account/export`, { headers: { Cookie: sessionCookie } })).json() as { completed_sentences: unknown[]; saved_words: unknown[] }
    assert.equal(exported.completed_sentences.length, 1)
    assert.equal(exported.saved_words.length, 1)

    assert.equal((await post('/api/account/password', { currentPassword: 'wrong-password-123', newPassword: 'another-long-password-1' }, sessionCookie)).status, 401)
    const changed = await post('/api/account/password', { currentPassword: 'very-long-password-123', newPassword: 'another-long-password-1' }, sessionCookie)
    assert.equal(changed.status, 200)
    assert.equal((await fetch(`${base}/api/account/export`, { headers: { Cookie: sessionCookie } })).status, 401)

    const reset = spawnSync(process.execPath, ['server/reset-password.ts', email], { env: { ...process.env, DATABASE_URL: process.env.TEST_DATABASE_URL }, encoding: 'utf8' })
    assert.equal(reset.status, 0, reset.stderr)
    assert.equal((await post('/api/account/reset', { code: reset.stdout.trim(), password: 'reset-long-password-12' })).status, 200)
    const afterReset = await post('/api/account/login', { email, password: 'reset-long-password-12' })
    assert.equal(afterReset.status, 200)
    const resetCookie = afterReset.headers.get('set-cookie')?.split(';')[0]!
    assert.equal((await post('/api/account/delete', { password: 'reset-long-password-12' }, resetCookie)).status, 200)
    assert.equal((await post('/api/account/login', { email, password: 'reset-long-password-12' })).status, 401)
  } finally { server.close(); await cache?.quit(); await db.pool.end() }
})

test('SQLite snapshot migrates into PostgreSQL once', { skip: !process.env.TEST_DATABASE_URL }, async () => {
  const folder = mkdtempSync(join(tmpdir(), 'decoder-migrate-'))
  const snapshot = join(folder, 'snapshot.sqlite')
  const source = createStore(snapshot)
  const session = randomBytes(24).toString('hex')
  source.createSession(session)
  source.setWord(session, 'xuexiao', true)
  source.completeSentence(session, 'school')
  source.addExerciseAttempt(session, 'see-words', 'school-meaning', true, 3)
  source.saveProfile(session, { level: 'new', targetHsk: 1, targetDate: '2027-06-01', dailyMinutes: 30, handwriting: false, explanationLocale: 'vi-VN' })
  source.close()
  const db = createPostgresStore(process.env.TEST_DATABASE_URL!)
  await db.init()
  await db.pool.query('DROP TABLE IF EXISTS migration_runs')
  const migrate = () => spawnSync(process.execPath, ['server/migrate-sqlite.ts', snapshot, '--execute'], { env: { ...process.env, DATABASE_URL: process.env.TEST_DATABASE_URL }, encoding: 'utf8' })
  try {
    const first = migrate()
    assert.equal(first.status, 0, first.stderr)
    const learner = await db.learnerFromGuest(session)
    assert.ok(learner)
    const progress = await db.store.progress(learner)
    assert.deepEqual(progress.savedWordIds, ['xuexiao'])
    assert.deepEqual(progress.completedSentenceIds, ['school'])
    assert.equal(progress.exerciseAttemptsCount, 1)
    assert.equal(progress.profile?.targetDate, '2027-06-01')
    assert.notEqual(migrate().status, 0)
  } finally { await db.pool.end(); rmSync(folder, { recursive: true, force: true }) }
})
