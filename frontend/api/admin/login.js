import { handler, readJson, send, clientIp, HttpError } from '../_lib/http.js'
import { checkPassword, sessionCookie } from '../_lib/auth.js'
import { getDb } from '../_lib/db.js'

// after MAX_FAILS wrong passwords from one address, that address waits WINDOW_MINUTES
const MAX_FAILS = 5
const WINDOW_MINUTES = 15

export default handler(['POST'], async (req, res) => {
  const db = await getDb()
  const ip = clientIp(req)

  const { rows } = await db.query(
    `select count(*)::int as fails from admin_login_attempts
     where ip = $1 and attempted_at > now() - make_interval(mins => $2)`,
    [ip, WINDOW_MINUTES]
  )
  if (rows[0].fails >= MAX_FAILS) {
    throw new HttpError(429, `too many wrong passwords. try again in ${WINDOW_MINUTES} minutes.`)
  }

  const { password } = await readJson(req)
  if (!checkPassword(password)) {
    await db.query('insert into admin_login_attempts (ip) values ($1)', [ip])
    // tidy up old attempts while we're here
    await db.query(`delete from admin_login_attempts where attempted_at < now() - interval '1 day'`)
    throw new HttpError(401, 'wrong password')
  }

  await db.query('delete from admin_login_attempts where ip = $1', [ip])
  send(res, 200, { ok: true }, { 'Set-Cookie': sessionCookie(req) })
})