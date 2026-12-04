import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import './AdminCounts.css'

// LOCAL-ONLY page (see vite-plugin-admin.js). only exists under `npm run dev`, at /admin.

const API = '/__admin/api'
const DEFAULT_METRICS = ['instagram', 'meetup', 'email_list']

const label = (metric) => metric.replace(/_/g, ' ')
const today = () => new Date().toLocaleDateString('en-CA') // YYYY-MM-DD in local time

async function call(path, options = {}) {
  const res = await fetch(API + path, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
    body: options.body ? JSON.stringify(options.body) : undefined,
  })
  const data = await res.json().catch(() => ({}))
  if (!res.ok) throw new Error(data.error || `request failed (${res.status})`)
  return data
}

export default function AdminCounts() {
  const [rows, setRows] = useState([])
  const [loading, setLoading] = useState(true)
  const [message, setMessage] = useState(null)

  const [date, setDate] = useState(today())
  const [entry, setEntry] = useState({})
  const [csv, setCsv] = useState('')

  const flash = (text, isError = false) => setMessage({ text, isError })

  const load = useCallback(async () => {
    try {
      const data = await call('/counts')
      setRows(data.rows)
    } catch (err) {
      flash(err.message, true)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    load()
  }, [load])

  // metrics in the order they first appear, defaults first
  const metrics = useMemo(() => {
    const seen = [...DEFAULT_METRICS]
    for (const r of rows) if (!seen.includes(r.metric)) seen.push(r.metric)
    return seen
  }, [rows])

  // one line per date, newest first, with "+N since the previous entry" per metric
  const history = useMemo(() => {
    const byDate = new Map()
    for (const r of rows) {
      if (!byDate.has(r.date)) byDate.set(r.date, {})
      byDate.get(r.date)[r.metric] = r
    }
    const dates = [...byDate.keys()].sort()
    const last = {}
    const lines = dates.map((d) => {
      const cells = {}
      for (const m of metrics) {
        const r = byDate.get(d)[m]
        if (!r) continue
        cells[m] = { ...r, change: last[m] == null ? null : r.total - last[m] }
        last[m] = r.total
      }
      return { date: d, cells }
    })
    return lines.reverse()
  }, [rows, metrics])

  // latest total, and growth since the first entry this year
  const summary = useMemo(() => {
    const year = String(new Date().getFullYear())
    return metrics
      .map((m) => {
        const mine = rows.filter((r) => r.metric === m)
        if (!mine.length) return null
        const latest = mine.at(-1)
        const firstThisYear = mine.find((r) => r.date.startsWith(year))
        return {
          metric: m,
          total: latest.total,
          date: latest.date,
          sinceJan: firstThisYear ? latest.total - firstThisYear.total : null,
          since: firstThisYear?.date,
        }
      })
      .filter(Boolean)
  }, [rows, metrics])

  async function saveEntry(e) {
    e.preventDefault()
    try {
      const { saved } = await call('/counts', { method: 'POST', body: { date, totals: entry } })
      flash(saved ? `saved ${saved} number${saved === 1 ? '' : 's'} for ${date}` : 'nothing to save: fill in at least one number')
      setEntry({})
      load()
    } catch (err) {
      flash(err.message, true)
    }
  }

  async function importCsv() {
    try {
      const { saved, skipped } = await call('/import', { method: 'POST', body: { csv } })
      flash(`imported ${saved} numbers` + (skipped.length ? `; skipped rows with dates I couldn't read: ${skipped.join(', ')}` : ''))
      setCsv('')
      load()
    } catch (err) {
      flash(err.message, true)
    }
  }

  async function deleteDate(line) {
    if (!window.confirm(`delete every number from ${line.date}?`)) return
    try {
      for (const cell of Object.values(line.cells)) {
        await call(`/counts/${cell.id}`, { method: 'DELETE' })
      }
      flash(`deleted ${line.date}`)
      load()
    } catch (err) {
      flash(err.message, true)
    }
  }

  async function publish() {
    try {
      const { stats } = await call('/publish', { method: 'POST' })
      flash(
        `site counter updated: ${stats.meetupMembers ?? '-'} on meetup, ${stats.instagramFollowers ?? '-'} on instagram. ` +
          'commit + push stats.json to put it live.'
      )
    } catch (err) {
      flash(err.message, true)
    }
  }

  return (
    <div className="admin">
      <title>member tracker · admin</title>

      <header className="admin-head">
        <div>
          <p className="admin-badge">local only</p>
          <h1>member tracker</h1>
        </div>
        <div className="admin-head-actions">
          <button className="btn btn-dark" onClick={publish}>update site counter</button>
          <Link className="btn btn-outline" to="/">back to site</Link>
        </div>
      </header>

      {message && (
        <p className={`admin-message${message.isError ? ' is-error' : ''}`} role="status">
          {message.text}
        </p>
      )}

      {summary.length > 0 && (
        <section className="admin-summary" aria-label="latest totals">
          {summary.map((s) => (
            <div key={s.metric} className="admin-stat">
              <p className="admin-stat-label">{label(s.metric)}</p>
              <p className="admin-stat-total">{s.total.toLocaleString()}</p>
              <p className="admin-stat-note">
                {s.sinceJan != null ? `+${s.sinceJan.toLocaleString()} since ${s.since}` : `as of ${s.date}`}
              </p>
            </div>
          ))}
        </section>
      )}

      <section className="admin-card">
        <h2>log new totals</h2>
        <form className="admin-form" onSubmit={saveEntry}>
          <label>
            date
            <input type="date" value={date} onChange={(e) => setDate(e.target.value)} required />
          </label>
          {metrics.map((m) => (
            <label key={m}>
              {label(m)}
              <input
                type="number"
                min="0"
                inputMode="numeric"
                value={entry[m] ?? ''}
                onChange={(e) => setEntry({ ...entry, [m]: e.target.value })}
              />
            </label>
          ))}
          <button className="btn btn-dark" type="submit">save</button>
        </form>
        <p className="admin-hint">type running totals; leave a box empty to skip it. saving the same date again overwrites it.</p>
      </section>

      <section className="admin-card">
        <h2>history</h2>
        {loading ? (
          <p>loading…</p>
        ) : history.length === 0 ? (
          <p>no numbers yet. import your spreadsheet below to get started.</p>
        ) : (
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th scope="col">date</th>
                  {metrics.map((m) => (
                    <th key={m} scope="col">{label(m)}</th>
                  ))}
                  <th scope="col"><span className="visually-hidden">actions</span></th>
                </tr>
              </thead>
              <tbody>
                {history.map((line) => (
                  <tr key={line.date}>
                    <th scope="row">{line.date}</th>
                    {metrics.map((m) => {
                      const c = line.cells[m]
                      return (
                        <td key={m}>
                          {c ? (
                            <>
                              {c.total.toLocaleString()}
                              {c.change != null && c.change !== 0 && (
                                <span className={`admin-change${c.change < 0 ? ' is-down' : ''}`}>
                                  {c.change > 0 ? '+' : ''}{c.change}
                                </span>
                              )}
                            </>
                          ) : (
                            <span className="admin-empty">–</span>
                          )}
                        </td>
                      )
                    })}
                    <td>
                      <button className="admin-delete" onClick={() => deleteDate(line)} aria-label={`delete ${line.date}`}>
                        delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section className="admin-card">
        <h2>import from your spreadsheet</h2>
        <p className="admin-hint">
          in google sheets, select your table <strong>including the header row</strong> (date, instagram, meetup, …),
          copy, and paste it here. a .csv export works too. dates already in the tracker get overwritten, so it's safe to re-import.
        </p>
        <textarea
          className="admin-textarea"
          rows={8}
          value={csv}
          onChange={(e) => setCsv(e.target.value)}
          aria-label="spreadsheet rows to import"
          placeholder={'Date\tInstagram\tMeetup\tEmail List\n2026-01-09\t192\t391\t0'}
        />
        <button className="btn btn-dark" onClick={importCsv} disabled={!csv.trim()}>import</button>
      </section>
    </div>
  )
}