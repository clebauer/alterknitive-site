import { handler, readJson, send, queryParam, HttpError } from '../_lib/http.js'
import { requireAdmin } from '../_lib/auth.js'
import { getDb, upsertCount } from '../_lib/db.js'
import { parseDate, parseCount, slug } from '../_lib/parse.js'

// GET    /api/admin/counts          every row, oldest first
// POST   /api/admin/counts          { date, totals: { instagram: 271, meetup: 596 } }
// DELETE /api/admin/counts?date=    every number on that date
export default handler(['GET', 'POST', 'DELETE'], async (req, res) => {
  requireAdmin(req)
  const db = await getDb()

  if (req.method === 'GET') {
    const { rows } = await db.query(
      `select id, to_char(recorded_on, 'YYYY-MM-DD') as date, metric, total
       from member_counts order by recorded_on, metric`
    )
    return send(res, 200, { rows })
  }

  if (req.method === 'POST') {
    const body = await readJson(req)
    const date = parseDate(body.date)
    if (!date) throw new HttpError(400, `"${body.date}" isn't a date I understand`)
    let saved = 0
    for (const [metric, value] of Object.entries(body.totals || {})) {
      if (value === '' || value == null) continue
      await upsertCount(db, date, slug(metric), parseCount(value))
      saved++
    }
    return send(res, 200, { saved })
  }

  const date = parseDate(queryParam(req, 'date'))
  if (!date) throw new HttpError(400, 'which date should I delete?')
  const { rowCount } = await db.query('delete from member_counts where recorded_on = $1', [date])
  send(res, 200, { deleted: rowCount })
})