import { useState } from 'react'
import { Link } from 'react-router-dom'
import styles from './Navbar.module.css'
import logoSunway from "../assets/logo.png";
import logoMugen from "../assets/mugen.png";
import ThemeToggle from "./ThemeToggle.jsx";

function Navbar() {
    const [isOpen, setIsOpen] = useState(false)

    return (
        <nav className={styles.navbar}>
            <Link to="/" className={styles.logo} aria-label="Judo Library, home">
                <img className={`${styles.logoImg} ${styles.logoTall} ${styles.darkOutline}`} src={logoSunway} alt="" width={148} height={256} />
                <img className={`${styles.logoImg} ${styles.logoSquare}`} src={logoMugen} alt="" width={50} height={50} />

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