const DAYS = [
    'Monday',
    'Tuesday',
    'Wednesday',
    'Thursday',
    'Friday',
    'Saturday',
    'Sunday',
]

// Order inside a day: start time, then club, then end time.
// Times are zero-padded "HH:MM" strings, so plain string comparison is correct.
const byTime = (a, b) =>
    a.start.localeCompare(b.start) ||
    a.club.localeCompare(b.club) ||
    a.end.localeCompare(b.end)

export function buildWeek(clubs) {
    // Step 1: every session of every club in one flat list, tagged with its club.
    const all = clubs.flatMap((club) =>
        (club.sessions ?? []).map((session) => ({
            ...session,
            club: club.shortName,
            clubId: club.id,
        })),
    )

    // Step 2: one object per day; filter() returns a fresh array, so sort() is safe here.
    return DAYS.map((day) => ({
        day,
        sessions: all.filter((session) => session.day === day).sort(byTime),
    }))
}