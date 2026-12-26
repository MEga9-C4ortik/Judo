import styles from "./About.module.css"
import {buildWeek} from "../lib/buildWeek.js";

function About() {
    const modules = import.meta.glob('../Data/Clubs/*.json',
        { eager: true, import: 'default' })
    const clubs = modules.clubs
    const week = buildWeek(clubs)

    return (
        <main className={styles.page}>
            <h1 className={styles.title}> About </h1>
            <section className={styles.block}>
                <h2 className={styles.blockTitle}></h2>
                <ol className={styles.week}>
                    {week.map((d, i) => (
                        <li key={i} className={styles.day}>
                            <h3 className={styles.dayName}>Monday</h3>
                            (week.items === null || week.items.length === 0)
                            ?
                            <p className={styles.empty}> No session </p>
                            :
                            {d.sessions.map((s, j) => (
                                <ul className={styles.sessions}>
                                    <li key={j} className={styles.session}>
                                        <span className={styles.time}></span>
                                        <span className={styles.clubTag}></span>
                                        <span className={styles.level}></span>
                                    </li>
                                </ul>
                            ))}
                        </li>
                    ))}
                </ol>
            </section>
        </main>
    )
}

export default About;