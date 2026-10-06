import assert from 'node:assert/strict'
import { randomBytes } from 'node:crypto'
import { once } from 'node:events'
import { test } from 'node:test'
import { createClient } from 'redis'
import { createApp } from './app.ts'
import { createAccounts } from './accounts.ts'
import { createPostgresStore, hashToken } from './postgres.ts'

test('PostgreSQL account claims guest learning and survives a new login', { skip: !process.env.TEST_DATABASE_URL }, async () => {
  process.env.APP_ORIGIN = 'http://127.0.0.1:4000'
  const db = createPostgresStore(process.env.TEST_DATABASE_URL!)
  await db.init()
  const cache = createClient({ url: process.env.TEST_VALKEY_URL })
  await cache.connect()
  const accounts = createAccounts(db, cache)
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
  } finally { server.close(); await cache.quit(); await db.pool.end() }
})
