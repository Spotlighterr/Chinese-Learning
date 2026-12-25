import { resolve } from 'node:path'
import { createApp } from './app.ts'
import { createStore } from './db.ts'
import { createPostgresStore } from './postgres.ts'
import { createAccounts } from './accounts.ts'
import { createClient } from 'redis'

const port = Number(process.env.PORT ?? 3001)
const databasePath = process.env.DATABASE_PATH ?? resolve(process.cwd(), '.data', 'chinese-decoder.sqlite')
async function main() {
  if (process.env.DATABASE_URL) {
    if (process.env.NODE_ENV === 'production' && (process.env.COOKIE_SECURE !== 'true' || !process.env.APP_ORIGIN?.startsWith('https://'))) throw new Error('Secure cookies and HTTPS APP_ORIGIN are required for accounts in production')
    if (process.env.NODE_ENV === 'production' && !process.env.VALKEY_URL) throw new Error('VALKEY_URL is required for account rate limiting in production')
    const db = createPostgresStore(process.env.DATABASE_URL)
    await db.init()
    // Fail fast while Valkey is away instead of queueing sign-in requests.
    const cache = process.env.VALKEY_URL ? createClient({ url: process.env.VALKEY_URL, disableOfflineQueue: true }) : undefined
    cache?.on('error', (error) => console.error('Valkey connection error:', error.message))
    if (cache) await cache.connect()
    await db.purgeExpired()
    setInterval(() => db.purgeExpired().catch((error) => console.error(error)), 86400000).unref()
    const accounts = createAccounts(db, cache)
    const app = createApp(db.store, true, { accountsRouter: accounts.router, resolveLearner: async (token, kind) => kind === 'auth' ? (await db.learnerFromAuth(token))?.learner_id : db.learnerFromGuest(token), readiness: async () => { await db.pool.query('SELECT 1'); await cache?.ping() } })
    app.listen(port, () => console.log(`Chinese Decoder API listening on port ${port} (PostgreSQL)`))
  } else {
    const store = createStore(databasePath)
    createApp(store, true).listen(port, () => console.log(`Chinese Decoder API listening on port ${port} (SQLite)`))
  }
}
main().catch((error) => { console.error(error); process.exitCode = 1 })
