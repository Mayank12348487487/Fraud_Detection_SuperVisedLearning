import { motion } from 'framer-motion'
import { FiSun, FiMoon, FiShield } from 'react-icons/fi'
import styles from './Header.module.css'

export default function Header({ theme, onToggleTheme }) {
    return (
        <motion.header
            className={styles.header}
            initial={{ opacity: 0, y: -14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
        >
            <div className={styles.brand}>
                <div className={styles.seal}>
                    <FiShield className={styles.sealIcon} />
                </div>
                <div>
                    <div className={styles.titleRow}>
                        <h1 className={styles.title}>Veritas</h1>
                        <span className={`${styles.editionTag} mono-num`}>CLEARINGHOUSE // V2</span>
                    </div>
                    <p className={styles.tagline}>
                        Supervised Transaction Forensics &amp; Real-Time Risk Scoring
                    </p>
                </div>
            </div>

            <div className={styles.controls}>
                <div className={styles.themeSwitch} role="group" aria-label="Color theme">
                    <button
                        type="button"
                        className={`${styles.themeBtn} ${theme === 'paper' ? styles.themeBtnActive : ''}`}
                        onClick={() => theme !== 'paper' && onToggleTheme()}
                    >
                        {theme === 'paper' && (
                            <motion.span
                                layoutId="themePill"
                                className={styles.themePill}
                                transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                            />
                        )}
                        <FiSun className={styles.themeIcon} />
                        <span>Paper</span>
                    </button>

                    <button
                        type="button"
                        className={`${styles.themeBtn} ${theme === 'obsidian' ? styles.themeBtnActive : ''}`}
                        onClick={() => theme !== 'obsidian' && onToggleTheme()}
                    >
                        {theme === 'obsidian' && (
                            <motion.span
                                layoutId="themePill"
                                className={styles.themePill}
                                transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                            />
                        )}
                        <FiMoon className={styles.themeIcon} />
                        <span>Obsidian</span>
                    </button>
                </div>

                <div className={`${styles.statusBadge} mono-num`}>
                    <span className={styles.liveDot} />
                    <span>MODEL ONLINE · 10% CUTOFF</span>
                </div>
            </div>
        </motion.header>
    )
}
