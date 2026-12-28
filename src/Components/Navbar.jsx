import { useState } from 'react'
import { Link } from 'react-router-dom'
import styles from './Navbar.module.css'
import logoSunway from "../assets/SUJ_logo_nobg.png";
import logoMugen from "../assets/Mugen-logo-nobg.png";
import ThemeToggle from "./ThemeToggle.jsx";

function Navbar() {
    const [isOpen, setIsOpen] = useState(false)

    return (
        <nav className={styles.navbar}>
            <Link to="/" className={styles.logo}>
                <img id={"SunwayLogo"} className={styles.logoImg} src={logoSunway} alt="Sunway Judo Club, home" width={148} height={256} />
                <img id={"MugenLogo"} className={styles.logoImg} src={logoMugen} alt="Mugen Judo Club, home" width={256} height={512} />

                <span className={styles.logoText}>Library</span>
            </Link>

            <div className={styles.actions}>
                <ul id="main-menu" className={`${styles.menu} ${isOpen ? styles.open : ''}`}>
                    <li><Link to="/" onClick={ () => setIsOpen(false)}>
                        Library</Link></li>
                    <li><Link to="/about" onClick={ () => setIsOpen(false)}>
                        About</Link></li>
                </ul>

                <ThemeToggle />

                <button
                    className={styles.burger}
                    aria-label="Menu"
                    aria-expanded={isOpen}
                    aria-controls="main-menu"
                    onClick={() => setIsOpen(!isOpen) }
                >
                    <span />
                    <span />
                    <span />
                </button>
            </div>
        </nav>
    )
}

export default Navbar;