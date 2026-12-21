import { handler, send } from './_lib/http.js'
import { getDb } from './_lib/db.js'

// PUBLIC: the latest meetup + instagram totals, for the counter on the site.
// Vercel's CDN caches the answer for 5 minutes, so visitors don't each hit the database.
export default handler(['GET'], async (req, res) => {
  const { rows } = await (await getDb()).query(
    `select distinct on (metric) metric, total
     from member_counts
     where metric in ('meetup', 'instagram')
     order by metric, recorded_on desc`
  )
  const latest = Object.fromEntries(rows.map((r) => [r.metric, r.total]))
  send(
    res,
    200,
    { meetupMembers: latest.meetup ?? null, instagramFollowers: latest.instagram ?? null },
    { 'Cache-Control': 'public, s-maxage=300, stale-while-revalidate=3600' }
  )
})