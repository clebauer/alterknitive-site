import { handler, send } from '../_lib/http.js'
import { clearedCookie } from '../_lib/auth.js'

export default handler(['POST'], async (req, res) => {
  send(res, 200, { ok: true }, { 'Set-Cookie': clearedCookie(req) })
})