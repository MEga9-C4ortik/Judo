const DAYS = [
    'Monday',
    'Tuesday',
    'Wednesday',
    'Thursday',
    'Friday',
    'Saturday',
    'Sunday',
]

export function buildWeek(clubs) {
    return DAYS.map((day) => {
        const sessions = clubs
            .flatMap((club) => {
                const all = club.sessions
                const thisDay = all.filter((event) => event.day === day)
                return thisDay.map((event) => ({
                    ...event,
                    club: club.shortName,
                    clubId: club.id,
                }))
            })
            .sort((a, b) => a.day - b.day);
        return { day, sessions }
    })
}