import styles from "./About.module.css";
import { buildWeek } from "../lib/buildWeek.js";

const modules = import.meta.glob("../Data/Clubs/*.json", {
    eager: true,
    import: "default",
});
const clubs = Object.values(modules).sort((a, b) => a.order - b.order);

const indexOfClub = (name) => clubs.findIndex((c) => c.name === name)

function About() {
    const week = buildWeek(clubs);

    return (
        <main className={styles.page}>
            <h1 className={styles.title}>About</h1>
            <section className={styles.block} aria-labelledby="week-title">
                <h2 id="week-title" className={styles.blockTitle}>Schedule</h2>
                <ol className={styles.week}>
                    {week.map((d) => (
                        <li key={d.day} className={styles.day}>
                            <h3 className={styles.dayName}>{d.day}</h3>
                            {d.sessions.length === 0 ? (
                                <p className={styles.empty}>No sessions</p>
                            ) : (
                                <ul className={styles.sessions}>
                                    {d.sessions.map((s) => (
                                        <li key={`${s.clubId}-${s.start}-${s.end}`}
                                            className={styles.session}
                                        >
                                            <span className={styles.time}>
                                                {s.start} – {s.end}
                                            </span>
                                            <span className={styles.clubTag}
                                                  data-slot={indexOfClub(s.clubId)}>
                                                {s.club}
                                            </span>
                                            <span className={styles.level}>
                                                {s.level}
                                            </span>
                                        </li>
                                    ))}
                                </ul>
                            )}
                        </li>
                    ))}
                </ol>
            </section>
        </main>
    );
}

export default About;