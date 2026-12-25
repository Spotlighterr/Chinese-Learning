import { randomBytes } from 'node:crypto'
import { createPostgresStore, hashToken } from './postgres.ts'

// Run only after confirming the learner's identity through another channel.
const email = process.argv[2]?.trim().toLowerCase()
if (!email || !process.env.DATABASE_URL) throw new Error('Usage: DATABASE_URL=... npm run reset-password -- <email>')
const db = createPostgresStore(process.env.DATABASE_URL)
await db.init()
const code = randomBytes(16).toString('hex')
const result = await db.pool.query("INSERT INTO password_resets(code_hash,user_id,expires_at) SELECT $1,id,now()+interval '1 hour' FROM users WHERE email=$2", [hashToken(code), email])
await db.pool.end()
if (!result.rowCount) throw new Error('No account with that email')
console.log(code)
