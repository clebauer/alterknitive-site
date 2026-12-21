import pg from 'pg'
import { HttpError } from './http.js'

// one small pool per server instance. on Vercel, use Neon's *pooled* connection string
// (the host has "-pooler" in it), which is built for many short-lived connections.
let pool = null
let ready = null

export async function getDb() {
  const url = process.env.DATABASE_URL
  if (!url) throw new HttpError(500, 'DATABASE_URL is not set')
  if (!pool) {
    pool = new pg.Pool({ connectionString: url, max: 3 })
    ready = pool.query(`
      create table if not exists member_counts (
        id          serial primary key,
        recorded_on date    not null,
        metric      text    not null,
        total       integer not null check (total >= 0),
        created_at  timestamptz not null default now(),
        unique (recorded_on, metric)
      );
      create table if not exists admin_login_attempts (
        ip           text not null,
        attempted_at timestamptz not null default now()
      );
      create index if not exists admin_login_attempts_ip on admin_login_attempts (ip, attempted_at);
    `)
  }
  try {
    await ready
  } catch (err) {
    // don't remember a failed connection: the next request starts fresh
    const broken = pool
    pool = null
    ready = null
    broken.end().catch(() => {})
    throw err
  }
  return pool
}

export async function upsertCount(client, date, metric, total) {
  if (!Number.isInteger(total) || total < 0) {
    throw new HttpError(400, `"${total}" isn't a whole number (${metric} on ${date})`)
  }
  await client.query(
    `insert into member_counts (recorded_on, metric, total) values ($1, $2, $3)
     on conflict (recorded_on, metric) do update set total = excluded.total`,
    [date, metric, total]
  )
}