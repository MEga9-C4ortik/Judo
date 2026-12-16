import { useState } from 'react'
import { Link } from 'react-router-dom'
import styles from './Navbar.module.css'
import logo from "../assets/logo.png";
import ThemeToggle from "./ThemeToggle.jsx";

function Navbar() {
    const [isOpen, setIsOpen] = useState(false)

    return (
        <nav className={styles.navbar}>
            <Link to="/" className={styles.logo}>
                <img className={styles.logoImg} src={logo} alt="Sunway Judo Club, home" width={148} height={256} />

                <span className={styles.logoText}>Sunway Judo Club</span>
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