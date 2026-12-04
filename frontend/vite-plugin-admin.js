// LOCAL-ONLY admin API for tracking member counts in Neon.
//
// - only runs under `npm run dev` (apply: 'serve'); it is never part of the Vercel build
// - only answers requests from this computer (127.0.0.1 / ::1)
// - reads DATABASE_URL from .env.local, which git ignores, so the password never leaves your machine
//
// data model: one row per (date, metric) holding the running total that day.
// "new since last time" is worked out when reading, so you only ever type totals.

import fs from 'node:fs'
import path from 'node:path'
import pg from 'pg'

const API = '/__admin/api'
const STATS_FILE = 'src/features/site/stats.json'

// which metric feeds which number on the public site counter
const PUBLISH_MAP = {
  meetup: 'meetupMembers',
  instagram: 'instagramFollowers',
}

export default function adminPlugin({ databaseUrl } = {}) {
  let pool = null
  let ready = null

  const db = () => {
    if (!databaseUrl) {
      throw new Error('DATABASE_URL is missing. Add it to frontend/.env.local and restart npm run dev.')
    }
    if (!pool) {
      pool = new pg.Pool({ connectionString: databaseUrl, max: 3 })
      ready = pool.query(`
        create table if not exists member_counts (
          id          serial primary key,
          recorded_on date    not null,
          metric      text    not null,
          total       integer not null check (total >= 0),
          created_at  timestamptz not null default now(),
          unique (recorded_on, metric)
        )
      `)
    }
    return ready.then(() => pool)
  }

  return {
    name: 'alterknitive-admin',
    apply: 'serve',

    configureServer(server) {
      server.middlewares.use(API, async (req, res) => {
        const send = (status, body) => {
          res.statusCode = status
          res.setHeader('Content-Type', 'application/json')
          res.end(JSON.stringify(body))
        }

        const ip = req.socket.remoteAddress || ''
        if (!['127.0.0.1', '::1', '::ffff:127.0.0.1'].includes(ip)) {
          return send(403, { error: 'admin is local-only' })
        }

        try {
          const url = new URL(req.url, 'http://localhost')
          const route = `${req.method} ${url.pathname}`
          const body = ['POST', 'PUT'].includes(req.method) ? await readJson(req) : null

          // all rows, oldest first
          if (route === 'GET /counts') {
            const { rows } = await (await db()).query(
              `select id, to_char(recorded_on, 'YYYY-MM-DD') as date, metric, total
               from member_counts order by recorded_on, metric`
            )
            return send(200, { rows })
          }

          // save one day: { date, totals: { instagram: 271, meetup: 596, ... } }
          if (route === 'POST /counts') {
            const date = parseDate(body.date)
            if (!date) return send(400, { error: `"${body.date}" isn't a date I understand` })
            let saved = 0
            for (const [metric, value] of Object.entries(body.totals || {})) {
              if (value === '' || value == null) continue
              await upsert(await db(), date, slug(metric), parseCount(value))
              saved++
            }
            return send(200, { saved })
          }

          // delete one row: /counts/123
          const del = url.pathname.match(/^\/counts\/(\d+)$/)
          if (req.method === 'DELETE' && del) {
            await (await db()).query('delete from member_counts where id = $1', [del[1]])
            return send(200, { deleted: 1 })
          }

          // paste a CSV straight from the spreadsheet: first column is the date,
          // every other column header becomes a metric
          if (route === 'POST /import') {
            const table = parseCsv(body.csv || '')
            if (table.length < 2) return send(400, { error: 'paste the header row plus at least one data row' })
            const [header, ...lines] = table
            const metrics = header.slice(1).map(slug)
            const client = await (await db()).connect()
            let saved = 0
            const skipped = []
            try {
              await client.query('begin')
              for (const line of lines) {
                if (line.every((cell) => cell.trim() === '')) continue
                const date = parseDate(line[0])
                if (!date) {
                  skipped.push(line[0])
                  continue
                }
                for (let i = 0; i < metrics.length; i++) {
                  const raw = (line[i + 1] ?? '').trim()
                  if (!metrics[i] || raw === '') continue
                  await upsert(client, date, metrics[i], parseCount(raw))
                  saved++
                }
              }
              await client.query('commit')
            } catch (err) {
              await client.query('rollback')
              throw err
            } finally {
              client.release()
            }
            return send(200, { saved, skipped })
          }

          // write the latest totals into stats.json so the public counter updates
          if (route === 'POST /publish') {
            const { rows } = await (await db()).query(
              `select distinct on (metric) metric, total, to_char(recorded_on, 'YYYY-MM-DD') as date
               from member_counts order by metric, recorded_on desc`
            )
            const file = path.resolve(server.config.root, STATS_FILE)
            const stats = JSON.parse(fs.readFileSync(file, 'utf8'))
            const latestDates = []
            for (const row of rows) {
              if (PUBLISH_MAP[row.metric]) {
                stats[PUBLISH_MAP[row.metric]] = row.total
                latestDates.push(row.date)
              }
            }
            stats.lastUpdated = latestDates.sort().at(-1) ?? stats.lastUpdated
            fs.writeFileSync(file, JSON.stringify(stats, null, 2) + '\n')
            return send(200, { stats })
          }

          send(404, { error: `no admin route for ${route}` })
        } catch (err) {
          send(500, { error: err.message })
        }
      })
    },
  }
}

// ---------- helpers ----------

function upsert(client, date, metric, total) {
  if (!Number.isInteger(total) || total < 0) {
    throw new Error(`"${total}" isn't a whole number (${metric} on ${date})`)
  }
  return client.query(
    `insert into member_counts (recorded_on, metric, total) values ($1, $2, $3)
     on conflict (recorded_on, metric) do update set total = excluded.total`,
    [date, metric, total]
  )
}

function readJson(req) {
  return new Promise((resolve, reject) => {
    let data = ''
    req.on('data', (chunk) => (data += chunk))
    req.on('end', () => {
      try {
        resolve(data ? JSON.parse(data) : {})
      } catch {
        reject(new Error('request body was not valid JSON'))
      }
    })
    req.on('error', reject)
  })
}

// "Email List" -> "email_list"
function slug(name) {
  return String(name).trim().toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '')
}

// "1,234" -> 1234
function parseCount(value) {
  return Number(String(value).replace(/[,\s]/g, ''))
}

// accepts 2026-01-09 or 1/9/2026; returns YYYY-MM-DD or null
function parseDate(value) {
  const s = String(value ?? '').trim()
  let m = s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/)
  if (m) return iso(m[1], m[2], m[3])
  m = s.match(/^(\d{1,2})\/(\d{1,2})\/(\d{2}|\d{4})$/)
  if (m) return iso(m[3].length === 2 ? `20${m[3]}` : m[3], m[1], m[2])
  return null
}

function iso(y, mo, d) {
  const date = new Date(Date.UTC(+y, +mo - 1, +d))
  if (date.getUTCMonth() !== +mo - 1) return null
  return date.toISOString().slice(0, 10)
}

// small CSV/TSV reader: handles quoted cells like "1,234".
// pasting cells copied straight from google sheets gives tabs, which works too.
function parseCsv(text) {
  const delimiter = text.includes('\t') ? '\t' : ','
  const rows = []
  let row = []
  let cell = ''
  let quoted = false
  for (let i = 0; i < text.length; i++) {
    const ch = text[i]
    if (quoted) {
      if (ch === '"' && text[i + 1] === '"') { cell += '"'; i++ }
      else if (ch === '"') quoted = false
      else cell += ch
    } else if (ch === '"') quoted = true
    else if (ch === delimiter) { row.push(cell); cell = '' }
    else if (ch === '\n' || ch === '\r') {
      if (ch === '\r' && text[i + 1] === '\n') i++
      row.push(cell); rows.push(row); row = []; cell = ''
    } else cell += ch
  }
  if (cell !== '' || row.length) { row.push(cell); rows.push(row) }
  return rows
}