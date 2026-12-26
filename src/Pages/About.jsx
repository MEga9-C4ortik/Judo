import styles from "./About.module.css"

function About() {
    const modules = import.meta.glob('../Data/clubs/*.json',
        { eager: true, import: 'default' })

    return (
        <>
            <h1 className={styles.title}> About </h1>
            <section className={styles.block}>
                <h2 className={styles.blockTitle}></h2>
                <ol className={styles.week}>
                    <li className={styles.day}>
                        <h3 className={styles.dayName}>Monday</h3>
                        () ?
                        <p className={styles.empty}> No session </p>
                        :
                        <ul className={styles.sessions}>
                            <li className={styles.session}>
                                <span className={styles.time}></span>
                                <span className={styles.clubTag}></span>
                                <span className={styles.level}></span>
                            </li>
                        </ul>
                    </li>
                </ol>
            </section>
        </>
    )
}

export default About;