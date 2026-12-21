// small helpers shared by every function in api/.
// files and folders starting with _ are not turned into URLs by Vercel.

export class HttpError extends Error {
  constructor(status, message) {
    super(message)
    this.status = status
  }
}

export function send(res, status, body, headers = {}) {
  res.statusCode = status
  res.setHeader('Content-Type', 'application/json')
  res.setHeader('Cache-Control', 'no-store')
  for (const [k, v] of Object.entries(headers)) res.setHeader(k, v)
  res.end(JSON.stringify(body))
}

// wraps a handler: allowed methods, JSON errors, never leaks stack traces
export function handler(methods, fn) {
  return async (req, res) => {
    try {
      if (!methods.includes(req.method)) {
        res.setHeader('Allow', methods.join(', '))
        throw new HttpError(405, `${req.method} not allowed`)
      }
      await fn(req, res)
    } catch (err) {
      if (err instanceof HttpError) return send(res, err.status, { error: err.message })
      console.error(err)
      send(res, 500, { error: 'something went wrong on the server' })
    }
  }
}

// JSON body. Vercel may have parsed it already (req.body); the local dev server hasn't.
export async function readJson(req) {
  if (req.body !== undefined) {
    if (typeof req.body === 'string') return req.body ? JSON.parse(req.body) : {}
    if (Buffer.isBuffer(req.body)) return JSON.parse(req.body.toString() || '{}')
    return req.body ?? {}
  }
  const chunks = []
  let size = 0
  for await (const chunk of req) {
    size += chunk.length
    if (size > 1_000_000) throw new HttpError(413, 'request is too large')
    chunks.push(chunk)
  }
  const text = Buffer.concat(chunks).toString()
  try {
    return text ? JSON.parse(text) : {}
  } catch {
    throw new HttpError(400, 'request body was not valid JSON')
  }
}

export function queryParam(req, name) {
  return new URL(req.url, 'http://x').searchParams.get(name)
}

export function clientIp(req) {
  const fwd = req.headers['x-forwarded-for']
  if (fwd) return String(fwd).split(',')[0].trim()
  return req.socket?.remoteAddress || 'unknown'
}