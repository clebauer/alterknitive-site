import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import './AdminCounts.css'

// the member tracker at /admin. password-protected: everything it shows or saves goes through
// /api/admin/*, which checks the login cookie (see api/_lib/auth.js).

const API = '/api/admin'
const DEFAULT_METRICS = ['instagram', 'meetup', 'email_list']

// where to look each number up. add a line here for any new metric.
const METRIC_LINKS = {
  instagram: 'https://www.instagram.com/alterknitive_org',
  meetup: 'https://www.meetup.com/alterknitive-fiber-arts-community/',
  email_list: 'https://docs.google.com/forms/d/1vXQRPuS_K4VG9M08vOUm-qTNlOdzW6hWSmpLkz0QMAA/edit#responses',
}

function MetricLink({ metric }) {
  const href = METRIC_LINKS[metric]
  if (!href) return <>{label(metric)}</>
  return (
    <a className="admin-link" href={href} target="_blank" rel="noopener">
      {label(metric)} ↗<span className="sr-only"> (opens in a new tab)</span>
    </a>
  )
}

const label = (metric) => metric.replace(/_/g, ' ')
const today = () => new Date().toLocaleDateString('en-CA') // YYYY-MM-DD in local time

async function call(path, options = {}) {
  const res = await fetch(API + path, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
    body: options.body ? JSON.stringify(options.body) : undefined,
  })
  const data = await res.json().catch(() => ({}))
  if (!res.ok) {
    const err = new Error(data.error || `request failed (${res.status})`)
    err.status = res.status
    throw err
  }
  return data
}

// ---------- growth chart ----------
// hand-drawn svg (no chart library). time on x, so uneven dates sit where they belong.
// two views: "totals" (real numbers) and "% growth" (every line starts at 0% so rates are comparable).
// colors follow the metric, not its rank: instagram blue, meetup orange, email list aqua.

const CHART = { w: 800, h: 340, l: 60, r: 104, t: 16, b: 32 }

function niceStep(x) {
  const pow = 10 ** Math.floor(Math.log10(x))
  const f = x / pow
  return (f <= 1 ? 1 : f <= 2 ? 2 : f <= 5 ? 5 : 10) * pow
}

const round = (n) => Math.round(n * 1e6) / 1e6
const fmtPct = (v) => `${v > 0 ? '+' : ''}${round(Math.round(v * 10) / 10).toLocaleString()}%`
const shortDate = (d) =>
  new Date(d + 'T00:00:00Z').toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' }).toLowerCase()
const monthLabel = (d) => new Date(d).toLocaleDateString('en-US', { month: 'short', timeZone: 'UTC' }).toLowerCase()

function GrowthChart({ rows, metrics }) {
  const [mode, setMode] = useState('total') // 'total' | 'percent'
  const [hidden, setHidden] = useState([]) // metrics switched off
  const [showPoints, setShowPoints] = useState(false)
  const [fromZero, setFromZero] = useState(false)
  const [hover, setHover] = useState(null)
  const { w, h, l, r, t, b } = CHART

  // every metric, with % growth measured from its first number above zero
  // (an email list that starts at 0 has nothing to grow "from", so it starts at its first real number)
  const all = useMemo(
    () =>
      metrics
        .map((metric, i) => {
          const pts = rows
            .filter((row) => row.metric === metric)
            .map((row) => ({ date: row.date, t: Date.parse(row.date), total: row.total }))
            .sort((x, z) => x.t - z.t)
          const base = pts.find((p) => p.total > 0)
          return {
            metric,
            color: `var(--series-${(i % 5) + 1})`,
            base,
            first: pts[0],
            pts: pts.map((p) => ({
              ...p,
              pct: base && p.t >= base.t ? ((p.total - base.total) / base.total) * 100 : null,
            })),
          }
        })
        .filter((s) => s.pts.length),
    [rows, metrics]
  )

  if (new Set(rows.map((row) => row.date)).size < 2) return null

  const val = (p) => (mode === 'total' ? p.total : p.pct)
  const series = all
    .filter((s) => !hidden.includes(s.metric))
    .map((s) => ({ ...s, line: s.pts.filter((p) => val(p) != null) }))
    .filter((s) => s.line.length)
  const dates = [...new Set(series.flatMap((s) => s.line.map((p) => p.date)))].sort()

  const toggle = (metric) =>
    setHidden((cur) => (cur.includes(metric) ? cur.filter((m) => m !== metric) : [...cur, metric]))

  const controls = (
    <div className="admin-controls">
      <div className="admin-seg" role="group" aria-label="chart view">
        <button type="button" aria-pressed={mode === 'total'} onClick={() => setMode('total')}>
          totals
        </button>
        <button type="button" aria-pressed={mode === 'percent'} onClick={() => setMode('percent')}>
          % growth
        </button>
      </div>
      <fieldset className="admin-chips">
        <legend className="sr-only">lines to show</legend>
        {all.map((s) => (
          <label key={s.metric} className="admin-chip">
            <input type="checkbox" checked={!hidden.includes(s.metric)} onChange={() => toggle(s.metric)} />
            <span className="admin-swatch" style={{ background: s.color }} aria-hidden="true" />
            {label(s.metric)}
          </label>
        ))}
      </fieldset>
      <div className="admin-toggles">
        <label>
          <input type="checkbox" checked={showPoints} onChange={(e) => setShowPoints(e.target.checked)} />
          show logged points
        </label>
        {mode === 'total' && (
          <label>
            <input type="checkbox" checked={fromZero} onChange={(e) => setFromZero(e.target.checked)} />
            start y axis at 0
          </label>
        )}
      </div>
    </div>
  )

  if (dates.length < 2) {
    return (
      <section className="admin-card admin-chart">
        <h2>growth</h2>
        {controls}
        <p className="admin-hint">
          {series.length ? 'this view needs at least two logged dates.' : 'switch on at least one line above.'}
        </p>
      </section>
    )
  }

  // y axis fits what's showing: a nice step below the lowest and above the highest value
  const values = series.flatMap((s) => s.line.map(val))
  const min = Math.min(...values)
  const max = Math.max(...values)
  const zeroStart = mode === 'total' && fromZero
  const lo0 = mode === 'percent' ? Math.min(0, min) : zeroStart ? 0 : min
  const step = niceStep((max - lo0 || Math.max(Math.abs(max), 1)) / 4)
  const lo = Math.floor(lo0 / step + 1e-9) * step
  let hi = Math.ceil(max / step - 1e-9) * step
  if (hi - max < step * 0.1) hi += step
  const ticks = Array.from({ length: Math.round((hi - lo) / step) + 1 }, (_, i) => round(lo + i * step))

  const t0 = Date.parse(dates[0])
  const t1 = Date.parse(dates.at(-1))
  const x = (time) => l + ((time - t0) / (t1 - t0)) * (w - l - r)
  const y = (v) => t + (1 - (v - lo) / (hi - lo)) * (h - t - b)
  const fmtTick = (v) => (mode === 'percent' ? fmtPct(v) : v.toLocaleString())

  // first of each month inside the range
  const xTicks = []
  const start = new Date(t0)
  for (let d = Date.UTC(start.getUTCFullYear(), start.getUTCMonth() + 1, 1); d <= t1; ) {
    xTicks.push({ at: d, text: monthLabel(d) })
    const n = new Date(d)
    d = Date.UTC(n.getUTCFullYear(), n.getUTCMonth() + 1, 1)
  }
  if (xTicks.length < 2) {
    xTicks.length = 0
    xTicks.push({ at: t0, text: shortDate(dates[0]) }, { at: t1, text: shortDate(dates.at(-1)) })
  }

  // end-of-line name labels, nudged apart so close numbers don't overlap
  const ends = series.map((s) => ({ s, y: y(val(s.line.at(-1))) })).sort((p, q) => p.y - q.y)
  for (let i = 1; i < ends.length; i++) if (ends[i].y - ends[i - 1].y < 15) ends[i].y = ends[i - 1].y + 15

  function onMove(e) {
    const box = e.currentTarget.getBoundingClientRect()
    const vx = ((e.clientX - box.left) / box.width) * w
    const time = t0 + ((vx - l) / (w - l - r)) * (t1 - t0)
    let best = dates[0]
    for (const d of dates) if (Math.abs(Date.parse(d) - time) < Math.abs(Date.parse(best) - time)) best = d
    setHover(best)
  }

  const hx = hover ? x(Date.parse(hover)) : null
  const hoverRows = hover
    ? series.map((s) => ({ s, p: s.line.find((p) => p.date === hover) })).filter((v) => v.p)
    : []
  const lateStarts = mode === 'percent' ? series.filter((s) => s.base && s.base.date !== s.first.date) : []

  return (
    <section className="admin-card admin-chart">
      <h2>growth</h2>
      {controls}

      <div className="admin-chart-box">
        <svg
          viewBox={`0 0 ${w} ${h}`}
          role="img"
          aria-label={`${mode === 'percent' ? 'percent growth' : 'line'} chart of ${series.map((s) => label(s.metric)).join(', ')} from ${dates[0]} to ${dates.at(-1)}. the history table has every number.`}
          onPointerMove={onMove}
          onPointerLeave={() => setHover(null)}
        >
          {ticks.map((v, i) => (
            <g key={v}>
              <line className={i === 0 || v === 0 ? 'chart-base' : 'chart-grid'} x1={l} x2={w - r} y1={y(v)} y2={y(v)} />
              <text className="chart-tick" x={l - 8} y={y(v)} textAnchor="end" dominantBaseline="middle">
                {fmtTick(v)}
              </text>
            </g>
          ))}
          {xTicks.map((tick) => (
            <text key={tick.at} className="chart-tick" x={x(tick.at)} y={h - 10} textAnchor="middle">
              {tick.text}
            </text>
          ))}

          {series.map((s) => (
            <polyline
              key={s.metric}
              className="chart-line"
              stroke={s.color}
              points={s.line.map((p) => `${x(p.t)},${y(val(p))}`).join(' ')}
            />
          ))}

          {showPoints &&
            series.map((s) =>
              s.line.map((p) => (
                <circle
                  key={s.metric + p.date}
                  className={`chart-pt${hover === p.date ? ' is-hover' : ''}`}
                  cx={x(p.t)}
                  cy={y(val(p))}
                  r={hover === p.date ? 6 : 3.5}
                  fill={s.color}
                />
              ))
            )}

          {ends.map(({ s, y: ly }) => {
            const last = s.line.at(-1)
            return (
              <g key={s.metric}>
                <circle className="chart-end" cx={x(last.t)} cy={y(val(last))} r="4.5" fill={s.color} />
                <text className="chart-name" x={x(last.t) + 12} y={ly} dominantBaseline="middle">
                  {label(s.metric)}
                </text>
              </g>
            )
          })}

          {hover && (
            <g>
              <line className="chart-cross" x1={hx} x2={hx} y1={t} y2={h - b} />
              {hoverRows.map(({ s, p }) => (
                <circle key={s.metric} className="chart-end" cx={hx} cy={y(val(p))} r="5" fill={s.color} />
              ))}
            </g>
          )}
          <rect x={l} y={t} width={w - l - r} height={h - t - b} fill="transparent" />
        </svg>

        {hover && (
          <div
            className="admin-tooltip"
            style={{ left: `${(hx / w) * 100}%` }}
            data-flip={hx > w * 0.55 ? 'left' : 'right'}
          >
            <strong>{shortDate(hover)}</strong>
            {hoverRows.map(({ s, p }) => (
              <span key={s.metric}>
                <span className="admin-swatch" style={{ background: s.color }} aria-hidden="true" />
                {label(s.metric)}{' '}
                {mode === 'percent'
                  ? `${fmtPct(p.pct)} (${p.total.toLocaleString()})`
                  : `${p.total.toLocaleString()}${p.pct != null ? ` (${fmtPct(p.pct)})` : ''}`}
              </span>
            ))}
          </div>
        )}
      </div>

      {mode === 'percent' && (
        <p className="admin-hint">
          every line starts at 0% on its first logged number, so you're comparing how fast each one grew, not how big it
          is.
          {lateStarts.map((s) => ` ${label(s.metric)} starts from its first number above zero (${shortDate(s.base.date)}).`)}
        </p>
      )}
    </section>
  )
}

function Tracker({ onLogout }) {
  const [rows, setRows] = useState([])
  const [loading, setLoading] = useState(true)
  const [message, setMessage] = useState(null)

  const [date, setDate] = useState(today())
  const [entry, setEntry] = useState({})

  const flash = (text, isError = false) => setMessage({ text, isError })

  const load = useCallback(async () => {
    try {
      const data = await call('/counts')
      setRows(data.rows)
    } catch (err) {
      if (err.status === 401) return onLogout() // login expired
      flash(err.message, true)
    } finally {
      setLoading(false)
    }
  }, [onLogout])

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

  async function deleteDate(line) {
    if (!window.confirm(`delete every number from ${line.date}?`)) return
    try {
      await call(`/counts?date=${line.date}`, { method: 'DELETE' })
      flash(`deleted ${line.date}`)
      load()
    } catch (err) {
      flash(err.message, true)
    }
  }

  async function logout() {
    await call('/logout', { method: 'POST' }).catch(() => {})
    onLogout()
  }

  return (
    <div className="admin">
      <title>member tracker · admin</title>

      <header className="admin-head">
        <div>
          <h1>member tracker</h1>
        </div>
        <div className="admin-head-actions">
          <button className="btn btn-dark" onClick={logout}>log out</button>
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
              <p className="admin-stat-label">
                <MetricLink metric={s.metric} />
              </p>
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
            <div key={m} className="admin-field">
              <div className="admin-field-head">
                <MetricLink metric={m} />
              </div>
              <input
                id={`entry-${m}`}
                aria-label={label(m)}
                type="number"
                min="0"
                inputMode="numeric"
                value={entry[m] ?? ''}
                onChange={(e) => setEntry({ ...entry, [m]: e.target.value })}
              />
            </div>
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
          <p>no numbers yet. log your first totals above.</p>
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

      <GrowthChart rows={rows} metrics={metrics} />
    </div>
  )
}
// ---------- login gate ----------

function Login({ onLogin }) {
  const [password, setPassword] = useState('')
  const [error, setError] = useState(null)
  const [busy, setBusy] = useState(false)

  async function submit(e) {
    e.preventDefault()
    setBusy(true)
    setError(null)
    try {
      await call('/login', { method: 'POST', body: { password } })
      onLogin()
    } catch (err) {
      setError(err.message)
      setPassword('')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="admin admin-login">
      <title>log in · admin</title>
      <form className="admin-card" onSubmit={submit}>
        <h1>member tracker</h1>
        <label className="admin-login-field">
          password
          <input
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            autoFocus
          />
        </label>
        {error && <p className="admin-message is-error" role="alert">{error}</p>}
        <button className="btn btn-dark" type="submit" disabled={busy}>
          {busy ? 'checking…' : 'log in'}
        </button>
      </form>
    </div>
  )
}

export default function AdminCounts() {
  const [status, setStatus] = useState('checking') // checking | in | out
  const loggedOut = useCallback(() => setStatus('out'), [])

  useEffect(() => {
    call('/me')
      .then(({ loggedIn }) => setStatus(loggedIn ? 'in' : 'out'))
      .catch(() => setStatus('out'))
  }, [])

  if (status === 'checking') return null
  if (status === 'out') return <Login onLogin={() => setStatus('in')} />
  return <Tracker onLogout={loggedOut} />
}