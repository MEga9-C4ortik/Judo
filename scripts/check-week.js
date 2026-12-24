// Differential test for the "week at a glance" logic of the About page.
// Expected results are computed here the slow, obvious way and compared with src/lib/buildWeek.js.
// Run it with: npm run check:week   (red until src/lib/buildWeek.js exists)
import process from 'node:process'

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']

const clubs = [
  { id: 'uni', shortName: 'Uni', sessions: [
    { day: 'Friday', start: '17:30', end: '19:00', level: 'Beginners', coachId: 'b', note: 'Not on holidays' },
    { day: 'Monday', start: '19:00', end: '20:30', level: 'All levels', coachId: 'a' },
    { day: 'Wednesday', start: '19:00', end: '20:30', level: 'All levels' },
  ] },
  { id: 'private', shortName: 'Dojo', sessions: [
    { day: 'Monday', start: '19:00', end: '21:00', level: 'Adults' },
    { day: 'Monday', start: '09:00', end: '10:00', level: 'Kids' },
    { day: 'Saturday', start: '10:00', end: '11:30', level: 'Kids 7-12' },
    { day: 'Funday', start: '10:00', end: '11:00', level: 'Typo day (must be ignored)' },
  ] },
]

// ---- the slow, obvious oracle: pick the smallest remaining session again and again ----
const before = (a, b) => a.start < b.start || (a.start === b.start && (a.club < b.club || (a.club === b.club && a.end < b.end)))
function oracle(list) {
  return DAYS.map((day) => {
    const pool = []
    for (const c of list) for (const s of c.sessions ?? []) if (s.day === day) pool.push({ ...s, clubId: c.id, club: c.shortName })
    const out = []
    while (pool.length) {
      let best = 0
      for (let i = 1; i < pool.length; i++) if (before(pool[i], pool[best])) best = i
      out.push(pool.splice(best, 1)[0])
    }
    return { day, sessions: out }
  })
}
const show = (w) => JSON.stringify(w.map((d) => [d.day, d.sessions.map((s) => `${s.club}${s.start}-${s.end}`)]))
const keyOf = (s) => `${s.clubId}|${s.start}|${s.end}|${s.level}`

let seed = 12345
const rnd = (n) => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed % n }
const randomClubs = () => ['aa', 'bb', 'cc'].slice(0, 1 + rnd(3)).map((id) => ({
  id, shortName: id.toUpperCase(),
  sessions: Array.from({ length: rnd(9) }, () => {
    const h = 6 + rnd(15), m = rnd(4) * 15, len = 1 + rnd(3)
    const t = (hh, mm) => `${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}`
    return { day: DAYS[rnd(7)], start: t(h, m), end: t(h + len, m), level: `L${rnd(3)}` }
  }),
}))

async function main() {
  let buildWeek
  try {
    const mod = await import('../src/lib/buildWeek.js')
    buildWeek = mod.buildWeek
    if (typeof buildWeek !== 'function') throw new Error('buildWeek is not exported as a function')
  } catch (e) {
    console.error(`Cannot run yet: ${e.message}`)
    console.error('Create src/lib/buildWeek.js with: export function buildWeek(clubs)')
    process.exitCode = 1
    return
  }

  const tests = []
  const test = (name, fn) => tests.push([name, fn])
  const same = (got, want) => (show(got) === show(want) ? true : `got ${show(got).slice(0, 90)}...`)

  test('always 7 days, Monday first', () => {
    const w = buildWeek(clubs)
    return w.length === 7 && w.every((d, i) => d.day === DAYS[i] && Array.isArray(d.sessions))
  })
  test('no clubs: 7 empty days', () => same(buildWeek([]), oracle([])) === true && buildWeek([]).every((d) => d.sessions.length === 0))
  test('a club without sessions does not crash', () => same(buildWeek([{ id: 'x', shortName: 'X' }, ...clubs]), oracle(clubs)))
  test('whole fixture matches the oracle', () => same(buildWeek(clubs), oracle(clubs)))
  test('every session appears exactly once, on its own day', () => {
    const w = buildWeek(clubs)
    const got = w.flatMap((d) => d.sessions.map((s) => `${d.day}|${keyOf(s)}`)).sort().join('\n')
    const want = oracle(clubs).flatMap((d) => d.sessions.map((s) => `${d.day}|${keyOf(s)}`)).sort().join('\n')
    return got === want || 'sessions are missing, duplicated or on the wrong day'
  })
  test('sessions are sorted by start time', () => buildWeek(clubs).every((d) => d.sessions.every((s, i) => i === 0 || d.sessions[i - 1].start <= s.start)))
  test('same start time: sorted by club short name (Dojo before Uni)', () => {
    const mon = buildWeek(clubs)[0].sessions.filter((s) => s.start === '19:00')
    return mon.length === 2 && mon[0].club === 'Dojo' && mon[1].club === 'Uni'
  })
  test('each session carries clubId, club (short name), start, end, level, coachId, note', () => {
    const s = buildWeek(clubs)[4].sessions[0]
    return s.clubId === 'uni' && s.club === 'Uni' && s.start === '17:30' && s.end === '19:00' && s.level === 'Beginners' && s.coachId === 'b' && s.note === 'Not on holidays'
  })
  test('an unknown day name is ignored', () => buildWeek(clubs).every((d) => d.sessions.every((s) => s.level !== 'Typo day (must be ignored)')))
  test('the order of the clubs in the input does not matter', () => same(buildWeek([...clubs].reverse()), oracle(clubs)))
  test('the input is not changed', () => { const snap = JSON.stringify(clubs); buildWeek(clubs); return JSON.stringify(clubs) === snap })
  test('200 random fixtures match the oracle', () => {
    for (let i = 0; i < 200; i++) { const c = randomClubs(); const r = same(buildWeek(c), oracle(c)); if (r !== true) return `fixture #${i}: ${r}` }
    return true
  })

  let failed = 0
  for (const [name, fn] of tests) {
    let r
    try { r = fn() } catch (e) { r = `threw: ${e.message}` }
    if (r !== true) failed++
    console.log(`${r === true ? 'PASS' : 'FAIL'}  ${name}${r === true ? '' : '  -> ' + r}`)
  }
  console.log(`\n${tests.length - failed}/${tests.length} passed`)
  process.exitCode = failed > 0 ? 1 : 0
}

main()
