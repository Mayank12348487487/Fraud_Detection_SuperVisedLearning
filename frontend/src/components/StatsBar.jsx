import { motion } from 'framer-motion'
import { FiLayers, FiAlertOctagon, FiCheckSquare, FiPercent } from 'react-icons/fi'
import styles from './StatsBar.module.css'

export default function StatsBar({ total, fraud, safe }) {
    const fraudRate = total > 0 ? Math.round((fraud / total) * 100) : 0

    const stats = [
        {
            code: '01',
            label: 'Inspections',
            value: total,
            icon: <FiLayers />,
            tone: 'neutral',
            progress: total > 0 ? 100 : 0,
        },
        {
            code: '02',
            label: 'Flagged Fraud',
            value: fraud,
            icon: <FiAlertOctagon />,
            tone: 'fraud',
            progress: total > 0 ? (fraud / total) * 100 : 0,
        },
        {
            code: '03',
            label: 'Cleared Safe',
            value: safe,
            icon: <FiCheckSquare />,
            tone: 'safe',
            progress: total > 0 ? (safe / total) * 100 : 0,
        },
        {
            code: '04',
            label: 'Anomaly Rate',
            value: `${fraudRate}%`,
            icon: <FiPercent />,
            tone: fraudRate >= 50 ? 'fraud' : fraudRate >= 20 ? 'warn' : 'safe',
            progress: fraudRate,
        },
    ]

    return (
        <section className={styles.bar} aria-label="Session ledger metrics">
            {stats.map((s, idx) => (
                <motion.div
                    key={s.label}
                    className={`${styles.stat} ${styles[`tone_${s.tone}`]}`}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.38, delay: idx * 0.05, ease: [0.16, 1, 0.3, 1] }}
                    whileHover={{ y: -2 }}
                >
                    <div className={styles.statTop}>
                        <span className={`${styles.statCode} mono-num`}>IDX/{s.code}</span>
                        <span className={styles.statIcon}>{s.icon}</span>
                    </div>
                    <motion.div
                        key={String(s.value)}
                        className={`${styles.statValue} mono-num`}
                        initial={{ opacity: 0.4, y: 4 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.25 }}
                    >
                        {s.value}
                    </motion.div>
                    <div className={styles.statLabel}>{s.label}</div>

                    <div className={styles.meterTrack}>
                        <motion.div
                            className={styles.meterFill}
                            initial={{ width: 0 }}
                            animate={{ width: `${s.progress}%` }}
                            transition={{ duration: 0.5, ease: 'easeOut' }}
                        />
                    </div>
                </motion.div>
            ))}
        </section>
    )
}
