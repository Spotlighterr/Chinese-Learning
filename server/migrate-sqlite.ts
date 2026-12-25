import { existsSync } from 'node:fs'
import { DatabaseSync } from 'node:sqlite'
import { randomUUID } from 'node:crypto'
import { createPostgresStore, hashToken } from './postgres.ts'

const source = process.argv[2]
const execute = process.argv.includes('--execute')
if (!source || !existsSync(source) || !process.env.DATABASE_URL) throw new Error('Usage: DATABASE_URL=... npm run migrate:sqlite -- <snapshot.sqlite> [--execute]')
const sqlite = new DatabaseSync(source, { readOnly: true })
const tables = ['sessions', 'saved_words', 'completed_sentences', 'segmentation_attempts', 'learning_profiles', 'exercise_attempts', 'completed_lessons', 'review_items'] as const
const rows = Object.fromEntries(tables.map((table) => [table, sqlite.prepare(`SELECT * FROM ${table}`).all()])) as Record<typeof tables[number], Record<string, unknown>[]>
console.log('SQLite snapshot rows:', Object.fromEntries(tables.map((table) => [table, rows[table].length])))
sqlite.close()
if (!execute) { console.log('Dry run only. Re-run with --execute after verifying a backup and stopping SQLite writes.'); process.exit(0) }

const db = createPostgresStore(process.env.DATABASE_URL)
await db.init()
const client = await db.pool.connect()
try {
  await client.query('BEGIN')
  // SQLite CURRENT_TIMESTAMP values are UTC without a zone.
  await client.query("SET LOCAL TIME ZONE 'UTC'")
  await client.query('SELECT pg_advisory_xact_lock(5130125)')
  await client.query('CREATE TABLE IF NOT EXISTS migration_runs (name text PRIMARY KEY, completed_at timestamptz NOT NULL DEFAULT now())')
  if ((await client.query("SELECT 1 FROM migration_runs WHERE name='sqlite-v1'")).rowCount) throw new Error('sqlite-v1 migration already completed')
  const learnerIds = new Map<string, string>()
  for (const row of rows.sessions) {
    const learner = randomUUID(), token = String(row.id)
    learnerIds.set(token, learner)
    await client.query('INSERT INTO learners(id,created_at) VALUES($1,$2)', [learner, row.created_at])
    await client.query("INSERT INTO guest_sessions(token_hash,learner_id,expires_at) VALUES($1,$2,now()+interval '365 days')", [hashToken(token), learner])
  }
  const imports: { table: typeof tables[number]; columns: string[]; target: string; learnerColumn?: string }[] = [
    { table: 'saved_words', target: 'saved_words', columns: ['word_id', 'created_at'] },
    { table: 'completed_sentences', target: 'completed_sentences', columns: ['sentence_id', 'completed_at'] },
    { table: 'segmentation_attempts', target: 'segmentation_attempts', columns: ['sentence_id', 'correct', 'extra', 'total', 'created_at'] },
    { table: 'learning_profiles', target: 'learning_profiles', columns: ['level', 'target_hsk', 'target_date', 'daily_minutes', 'handwriting', 'explanation_locale', 'updated_at'] },
    { table: 'exercise_attempts', target: 'exercise_attempts', columns: ['lesson_id', 'exercise_id', 'correct', 'created_at'] },
    { table: 'completed_lessons', target: 'completed_lessons', columns: ['lesson_id', 'completed_at'] },
    { table: 'review_items', target: 'review_items', columns: ['word_id', 'repetitions', 'interval_days', 'ease', 'due_at'] },
  ]
  for (const item of imports) for (const row of rows[item.table]) {
    const learner = learnerIds.get(String(row.session_id))
    if (!learner) throw new Error(`Missing session for ${item.table}`)
    const columns = ['learner_id', ...item.columns]
    const values = [learner, ...item.columns.map((column) => column === 'handwriting' || column === 'correct' && item.table === 'exercise_attempts' ? Boolean(row[column]) : row[column])]
    await client.query(`INSERT INTO ${item.target}(${columns.join(',')}) VALUES(${columns.map((_, index) => `$${index + 1}`).join(',')})`, values)
  }
  await client.query("INSERT INTO migration_runs(name) VALUES('sqlite-v1')")
  await client.query('COMMIT')
  console.log('Migration committed. Verify counts and account claim before cutover.')
} catch (error) { await client.query('ROLLBACK'); throw error }
finally { client.release(); await db.pool.end() }
