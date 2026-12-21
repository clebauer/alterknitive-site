// "Email List" -> "email_list"
export function slug(name) {
  return String(name).trim().toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '')
}

// "1,234" -> 1234
export function parseCount(value) {
  return Number(String(value).replace(/[,\s]/g, ''))
}

// accepts 2026-01-09 or 1/9/2026; returns YYYY-MM-DD or null
export function parseDate(value) {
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
// cells copied straight from google sheets come as tabs, which works too.
export function parseCsv(text) {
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