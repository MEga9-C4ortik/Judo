import { useState } from "react";
import styles from "./About.module.css";
import { buildWeek } from "../lib/buildWeek.js";
import about from "../Data/about.json";

const modules = import.meta.glob("../Data/Clubs/*.json", {
    eager: true,
    import: "default",
});
const clubs = Object.values(modules).sort((a, b) => a.order - b.order);

// Position of a club in the sorted list. It picks the shape of the club's tag
// (see .clubTag in the CSS), so it is counted over ALL clubs, not the filtered ones.
const indexOfClub = (id) => clubs.findIndex((c) => c.id === id);

// https links open in a new tab; tel: and mailto: links must not.
const linkProps = (href) =>
    href.startsWith("https://")
        ? { target: "_blank", rel: "noopener noreferrer" }
        : {};

function About() {
    const [selected, setSelected] = useState("all");
    const shown =
        selected === "all" ? clubs : clubs.filter((c) => c.id === selected);
    const week = buildWeek(shown);

    return (
        <main className={styles.page}>
            <h1 className={styles.title}>About</h1>

            <section
                className={`${styles.block} ${styles.wide}`}
                aria-labelledby="week-title"
            >
                <h2 id="week-title" className={styles.blockTitle}>
                    Schedule
                </h2>

                <div
                    className={styles.filter}
                    role="group"
                    aria-label="Filter schedule by club"
                >
                    <button
                        type="button"
                        className={styles.filterBtn}
                        aria-pressed={selected === "all"}
                        onClick={() => setSelected("all")}
                    >
                        All clubs
                    </button>
                    {clubs.map((c) => (
                        <button
                            key={c.id}
                            type="button"
                            className={styles.filterBtn}
                            aria-pressed={selected === c.id}
                            onClick={() => setSelected(c.id)}
                        >
                            <span
                                className={styles.swatch}
                                data-slot={indexOfClub(c.id)}
                                aria-hidden="true"
                            />
                            {c.shortName}
                        </button>
                    ))}
                </div>

                <ol className={styles.week}>
                    {week.map((d) => (
                        <li key={d.day} className={styles.day}>
                            <h3 className={styles.dayName}>{d.day}</h3>
                            {d.sessions.length === 0 ? (
                                <p className={styles.empty}>No sessions</p>
                            ) : (
                                <ul className={styles.sessions}>
                                    {d.sessions.map((s) => (
                                        <li
                                            key={`${s.clubId}-${s.start}-${s.end}`}
                                            className={styles.session}
                                        >
                                            <span className={styles.time}>
                                                {s.start} – {s.end}
                                            </span>
                                            <span
                                                className={styles.clubTag}
                                                data-slot={indexOfClub(s.clubId)}
                                            >
                                                {s.club}
                                            </span>
                                            <span className={styles.level}>
                                                {s.level}
                                            </span>
                                            {s.note && (
                                                <span className={styles.note}>
                                                    {s.note}
                                                </span>
                                            )}
                                        </li>
                                    ))}
                                </ul>
                            )}
                        </li>
                    ))}
                </ol>
            </section>

            <div className={styles.columns}>
                {clubs.map((c) => (
                    <section
                        key={c.id}
                        className={styles.col}
                        aria-labelledby={`club-${c.id}`}
                    >
                        <h2 id={`club-${c.id}`} className={styles.blockTitle}>
                            {c.name}
                        </h2>
                        <p className={styles.text}>{c.summary}</p>

                        <h3 className={styles.subTitle}>Where</h3>
                        <p className={styles.address}>
                            {c.venue.name}, {c.venue.address}
                        </p>
                        <a
                            className={styles.action}
                            href={c.venue.mapsUrl}
                            {...linkProps(c.venue.mapsUrl)}
                        >
                            Open in Google Maps
                        </a>

                        <h3 className={styles.subTitle}>Coaches</h3>
                        <ul className={styles.trainers}>
                            {c.trainers.map((t) => (
                                <li key={t.id} className={styles.trainer}>
                                    {t.photo && (
                                        <img
                                            className={styles.avatar}
                                            src={t.photo}
                                            alt=""
                                            width="56"
                                            height="56"
                                            loading="lazy"
                                        />
                                    )}
                                    <div className={styles.trainerText}>
                                        <span className={styles.trainerName}>
                                            {t.name}
                                        </span>
                                        <span className={styles.trainerMeta}>
                                            {t.rank}
                                        </span>
                                        {t.bio && (
                                            <p className={styles.bio}>{t.bio}</p>
                                        )}
                                    </div>
                                </li>
                            ))}
                        </ul>

                        <h3 className={styles.subTitle}>How to join</h3>
                        <ol className={styles.steps}>
                            {c.join.steps.map((step) => (
                                <li key={step}>{step}</li>
                            ))}
                        </ol>
                        <p className={styles.fee}>{c.join.fee}</p>
                        {c.join.trial && (
                            <p className={styles.text}>{c.join.trial}</p>
                        )}

                        <h3 className={styles.subTitle}>Contact</h3>
                        <ul className={styles.contacts}>
                            {c.contacts.map((k) => (
                                <li key={k.href}>
                                    <a
                                        className={styles.contact}
                                        href={k.href}
                                        {...linkProps(k.href)}
                                    >
                                        {k.label}
                                    </a>
                                </li>
                            ))}
                        </ul>

                        <p className={styles.updated}>Updated {c.updatedAt}</p>
                    </section>
                ))}
            </div>

            <div className={styles.columns}>
                <section className={styles.col} aria-labelledby="faq-title">
                    <h2 id="faq-title" className={styles.blockTitle}>
                        FAQ
                    </h2>
                    {about.faq.map((f) => (
                        <details key={f.q} className={styles.faqItem}>
                            <summary>{f.q}</summary>
                            <p className={styles.answer}>{f.a}</p>
                        </details>
                    ))}
                </section>

                <section className={styles.col} aria-labelledby="etiquette-title">
                    <h2 id="etiquette-title" className={styles.blockTitle}>
                        Dojo etiquette
                    </h2>
                    <ul className={styles.rules}>
                        {about.etiquette.map((r) => (
                            <li key={r.title} className={styles.rule}>
                                <span className={styles.ruleTitle}>{r.title}</span>
                                <p className={styles.ruleText}>{r.text}</p>
                            </li>
                        ))}
                    </ul>
                </section>
            </div>
        </main>
    );
}

export default About;