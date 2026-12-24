// Checks the club data behind the About page: src/Data/clubs/*.json and src/Data/about.json.
// Usage: npm run validate:clubs            (checks src/Data)
//        node scripts/validate-clubs.js docs/examples   (checks another folder with the same layout)
// Errors fail the run (exit code 1); warnings are printed but do not.
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import process from 'node:process'

const BASE = process.argv[2] ?? 'src/Data'
const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']
const TIME = /^([01]\d|2[0-3]):[0-5]\d$/
const SLUG = /^[a-z0-9-]+$/
const MAPS_HOSTS = ['maps.app.goo.gl', 'goo.gl', 'www.google.com', 'google.com', 'maps.google.com', 'www.waze.com', 'waze.com']
const CONTACT_TYPES = {
  instagram: { scheme: 'https:', hosts: ['instagram.com', 'www.instagram.com'] },
  facebook: { scheme: 'https:', hosts: ['facebook.com', 'www.facebook.com', 'fb.com'] },
  tiktok: { scheme: 'https:', hosts: ['tiktok.com', 'www.tiktok.com'] },
  youtube: { scheme: 'https:', hosts: ['youtube.com', 'www.youtube.com', 'youtu.be'] },
  whatsapp: { scheme: 'https:', hosts: ['wa.me', 'chat.whatsapp.com'] },
  telegram: { scheme: 'https:', hosts: ['t.me'] },
  website: { scheme: 'https:', hosts: null },
  email: { scheme: 'mailto:', hosts: null },
  phone: { scheme: 'tel:', hosts: null },
}

const errors = []
const warnings = []
const err = (where, msg) => errors.push(`${where}: ${msg}`)
const warn = (where, msg) => warnings.push(`${where}: ${msg}`)
const isText = (v) => typeof v === 'string' && v.trim() !== ''
const needText = (where, obj, key) => {
  if (!isText(obj?.[key])) err(where, `"${key}" is missing or empty`)
  else if (obj[key] !== obj[key].trim()) err(where, `"${key}" has leading or trailing spaces`)
}
const read = (file) => {
  try { return JSON.parse(readFileSync(file, 'utf8')) } catch (e) { err(file, `cannot read JSON (${e.message})`); return null }
}
function scanTodo(where, value) {
  if (typeof value === 'string') { if (/TODO|\bxxx\b/i.test(value)) warn(where, `placeholder text left in: "${value.slice(0, 40)}"`) }
  else if (Array.isArray(value)) value.forEach((v, i) => scanTodo(`${where}[${i}]`, v))
  else if (value && typeof value === 'object') Object.entries(value).forEach(([k, v]) => scanTodo(`${where}.${k}`, v))
}
function checkUrl(where, href, { scheme, hosts }) {
  let url
  try { url = new URL(href) } catch { return err(where, `"${href}" is not a valid link`) }
  if (url.protocol !== scheme) return err(where, `link must use "${scheme}" (got "${url.protocol}")`)
  if (hosts && !hosts.includes(url.hostname)) warn(where, `unexpected host "${url.hostname}" (expected ${hosts.join(' / ')})`)
}

const clubsDir = join(BASE, 'clubs')
const files = existsSync(clubsDir) ? readdirSync(clubsDir).filter((f) => f.endsWith('.json')).sort() : []
if (files.length === 0) warn(clubsDir, 'no club files yet: copy docs/examples/clubs/*.json there and fill them in')
const ids = new Set()
const shortNames = new Set()

for (const f of files) {
  const where = `clubs/${f}`
  const club = read(join(clubsDir, f))
  if (!club) continue
  scanTodo(where, club)
  for (const k of ['id', 'name', 'shortName', 'summary']) needText(where, club, k)
  if (isText(club.id)) {
    if (!SLUG.test(club.id)) err(where, '"id" must be lowercase letters, digits and hyphens')
    if (ids.has(club.id)) err(where, `duplicate club id "${club.id}"`)
    ids.add(club.id)
  }
  if (isText(club.shortName)) {
    if (club.shortName.length > 10) err(where, '"shortName" is longer than 10 characters (it is used as a small tag)')
    if (shortNames.has(club.shortName)) err(where, `duplicate shortName "${club.shortName}"`)
    shortNames.add(club.shortName)
  }
  if (club.order !== undefined && !Number.isInteger(club.order)) err(where, '"order" must be a whole number')
  if (!/^\d{4}-\d{2}-\d{2}$/.test(club.updatedAt ?? '') || Number.isNaN(Date.parse(club.updatedAt))) err(where, '"updatedAt" must be a real date like 2026-12-20')

  const venue = club.venue ?? {}
  for (const k of ['name', 'address']) needText(`${where} venue`, venue, k)
  if (!isText(venue.mapsUrl)) err(`${where} venue`, '"mapsUrl" is missing')
  else checkUrl(`${where} venue.mapsUrl`, venue.mapsUrl, { scheme: 'https:', hosts: MAPS_HOSTS })

  const trainers = Array.isArray(club.trainers) ? club.trainers : []
  if (trainers.length === 0) err(where, 'at least one trainer is required')
  const trainerIds = new Set()
  trainers.forEach((t, i) => {
    const w = `${where} trainers[${i}]`
    for (const k of ['id', 'name', 'rank']) needText(w, t, k)
    if (isText(t.id)) { if (!SLUG.test(t.id)) err(w, '"id" must be lowercase letters, digits and hyphens'); if (trainerIds.has(t.id)) err(w, `duplicate trainer id "${t.id}"`); trainerIds.add(t.id) }
    if (t.photo) {
      if (!String(t.photo).startsWith('/')) err(w, '"photo" must be a path like /trainers/ali.jpg (a file inside public/)')
      else if (!existsSync(join('public', t.photo))) err(w, `photo file public${t.photo} does not exist`)
    }
  })

  const sessions = Array.isArray(club.sessions) ? club.sessions : []
  if (sessions.length === 0) err(where, 'at least one session is required')
  const seen = new Set()
  sessions.forEach((s, i) => {
    const w = `${where} sessions[${i}]`
    if (!DAYS.includes(s.day)) err(w, `"day" must be one of ${DAYS.join(', ')} (got "${s.day}")`)
    for (const k of ['start', 'end']) if (!TIME.test(s[k] ?? '')) err(w, `"${k}" must be 24h time like 19:00 (got "${s[k]}")`)
    if (TIME.test(s.start ?? '') && TIME.test(s.end ?? '') && s.end <= s.start) err(w, `"end" (${s.end}) must be later than "start" (${s.start})`)
    needText(w, s, 'level')
    if (s.coachId && !trainerIds.has(s.coachId)) err(w, `coachId "${s.coachId}" is not one of this club's trainers`)
    const key = `${s.day}|${s.start}`
    if (seen.has(key)) warn(w, `another session already starts on ${s.day} at ${s.start}`)
    seen.add(key)
  })

  const howToJoin = club.join ?? {}
  if (!Array.isArray(howToJoin.steps) || howToJoin.steps.length === 0 || !howToJoin.steps.every(isText)) err(`${where} join`, '"steps" must be a list of non-empty sentences')
  needText(`${where} join`, howToJoin, 'fee')

  const contacts = Array.isArray(club.contacts) ? club.contacts : []
  if (contacts.length === 0) err(where, 'at least one contact is required')
  contacts.forEach((c, i) => {
    const w = `${where} contacts[${i}]`
    const rule = CONTACT_TYPES[c.type]
    if (!rule) return err(w, `"type" must be one of ${Object.keys(CONTACT_TYPES).join(', ')} (got "${c.type}")`)
    needText(w, c, 'label')
    if (!isText(c.href)) err(w, '"href" is missing')
    else if (rule.scheme === 'https:') checkUrl(w, c.href, rule)
    else if (!c.href.startsWith(rule.scheme)) err(w, `"href" must start with ${rule.scheme}`)
  })
}

const aboutFile = join(BASE, 'about.json')
if (!existsSync(aboutFile)) warn(aboutFile, 'missing: it holds the FAQ and the etiquette list (see docs/examples/about.json)')
else {
  const about = read(aboutFile)
  if (about) {
    scanTodo('about.json', about)
    const list = (key, fields) => {
      if (!Array.isArray(about[key]) || about[key].length === 0) return err('about.json', `"${key}" must be a non-empty list`)
      about[key].forEach((item, i) => fields.forEach((f) => needText(`about.json ${key}[${i}]`, item, f)))
    }
    list('faq', ['q', 'a'])
    list('etiquette', ['title', 'text'])
  }
}

warnings.forEach((w) => console.warn(`warning: ${w}`))
errors.forEach((e) => console.error(`error: ${e}`))
console.log(`${files.length} club file(s) checked in ${BASE}: ${errors.length} error(s), ${warnings.length} warning(s)`)
process.exitCode = errors.length > 0 ? 1 : 0
