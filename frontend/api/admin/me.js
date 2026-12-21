import { handler, send } from '../_lib/http.js'
import { isLoggedIn } from '../_lib/auth.js'

// lets the admin page know whether to show the login box
export default handler(['GET'], async (req, res) => {
  send(res, 200, { loggedIn: isLoggedIn(req) })
})