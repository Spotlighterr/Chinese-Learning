import { randomBytes } from 'node:crypto'
import { createPostgresStore, hashToken } from './postgres.ts'

if (!process.env.DATABASE_URL) throw new Error('DATABASE_URL is required')
const db = createPostgresStore(process.env.DATABASE_URL)
await db.init()
const code = randomBytes(16).toString('hex')
await db.pool.query("INSERT INTO signup_invites(code_hash,expires_at) VALUES($1,now()+interval '7 days')", [hashToken(code)])
console.log(code)
await db.pool.end()
