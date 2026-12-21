// password login for the admin page.
//
// - ADMIN_PASSWORD: the password you and jessie type in
// - SESSION_SECRET: a long random string used to sign the login cookie (never typed by anyone)
//
// a successful login sets an HttpOnly cookie: page JavaScript can't read it,
// it only goes to /api, and it expires after SESSION_DAYS.

import crypto from 'node:crypto'
import { HttpError } from './http.js'

const COOKIE = 'ak_admin'
const SESSION_DAYS = 7

function secret() {
  const s = process.env.SESSION_SECRET
  if (!s || s.length < 32) throw new HttpError(500, 'SESSION_SECRET is missing or shorter than 32 characters')
  return s
}

const sign = (payload) => crypto.createHmac('sha256', secret()).update(payload).digest('base64url')

// compares two strings without leaking how many characters matched
export function safeEqual(a, b) {
  const ha = crypto.createHash('sha256').update(String(a)).digest()
  const hb = crypto.createHash('sha256').update(String(b)).digest()
  return crypto.timingSafeEqual(ha, hb)
}

export function checkPassword(given) {
  const real = process.env.ADMIN_PASSWORD
  if (!real || real.length < 12) throw new HttpError(500, 'ADMIN_PASSWORD is missing or shorter than 12 characters')
  return safeEqual(given ?? '', real)
}

function cookieAttrs(req, maxAge) {
  // "Secure" (https only) everywhere except plain-http localhost while developing
  const host = String(req.headers.host || '')
  const local = host.startsWith('localhost') || host.startsWith('127.0.0.1')
  return `Path=/api; HttpOnly; SameSite=Strict; Max-Age=${maxAge}${local ? '' : '; Secure'}`
}

export function sessionCookie(req) {
  const payload = Buffer.from(JSON.stringify({ exp: Date.now() + SESSION_DAYS * 864e5 })).toString('base64url')
  return `${COOKIE}=${payload}.${sign(payload)}; ${cookieAttrs(req, SESSION_DAYS * 86400)}`
}

export function clearedCookie(req) {
  return `${COOKIE}=; ${cookieAttrs(req, 0)}`
}

export function isLoggedIn(req) {
  const raw = String(req.headers.cookie || '')
    .split(';')
    .map((c) => c.trim())
    .find((c) => c.startsWith(`${COOKIE}=`))
  if (!raw) return false
  const [payload, sig] = raw.slice(COOKIE.length + 1).split('.')
  if (!payload || !sig || !safeEqual(sig, sign(payload))) return false
  try {
    return JSON.parse(Buffer.from(payload, 'base64url').toString()).exp > Date.now()
  } catch {
    return false
  }
}

export function requireAdmin(req) {
  if (!isLoggedIn(req)) throw new HttpError(401, 'please log in')
  // extra guard against cross-site requests: our page always sends JSON
  if (req.method !== 'GET' && !String(req.headers['content-type'] || '').includes('application/json')) {
    throw new HttpError(415, 'expected JSON')
  }
}