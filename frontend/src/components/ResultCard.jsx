import { useRef } from 'react'
import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion'
import { FiAlertOctagon, FiCheckCircle } from 'react-icons/fi'
import styles from './ResultCard.module.css'

export default function ResultCard({ result }) {
    const isFraud = result.isFraud === 1
    const score = typeof result.fraudScore === 'number' ? result.fraudScore : isFraud ? 85 : 2
    const threshold = result.threshold ?? 10

    // 3D perspective card tilt on pointer hover
    const cardRef = useRef(null)
    const mx = useMotionValue(0)
    const my = useMotionValue(0)
    const rx = useSpring(useTransform(my, [-0.5, 0.5], [6, -6]), { stiffness: 260, damping: 24 })
    const ry = useSpring(useTransform(mx, [-0.5, 0.5], [-6, 6]), { stiffness: 260, damping: 24 })

    const handleMove = (e) => {
        const rect = cardRef.current?.getBoundingClientRect()
        if (!rect) return
        mx.set((e.clientX - rect.left) / rect.width - 0.5)
        my.set((e.clientY - rect.top) / rect.height - 0.5)
    }

    const handleLeave = () => {
        mx.set(0)
        my.set(0)
    }

    // SVG gauge geometry
    const radius = 44
    const circumference = 2 * Math.PI * radius
    const clampedScore = Math.max(0, Math.min(100, score))
    const strokeDashoffset = circumference - (clampedScore / 100) * circumference

    return (
        <div style={{ perspective: 900 }}>
            <motion.div
                ref={cardRef}
                onMouseMove={handleMove}
                onMouseLeave={handleLeave}
                style={{ rotateX: rx, rotateY: ry, transformStyle: 'preserve-3d' }}
                className={`${styles.card} ${isFraud ? styles.fraudCard : styles.safeCard}`}
                initial={{ opacity: 0, y: 18, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -14, scale: 0.96 }}
                transition={{ duration: 0.42, ease: [0.16, 1, 0.3, 1] }}
            >
                <div className={styles.topRow}>
                    <div className={`${styles.stamp} mono-num`}>
                        {isFraud ? (
                            <>
                                <FiAlertOctagon /> FLAGGED // ANOMALY DETECTED
                            </>
                        ) : (
                            <>
                                <FiCheckCircle /> CLEARED // VERIFIED LEDGER
                            </>
                        )}
                    </div>
                    <span className={`${styles.cutoffTag} mono-num`}>
                        CUTOFF {threshold}%
                    </span>
                </div>

                <div className={styles.bodyGrid}>
                    {/* Animated Circular Probability Gauge */}
                    <div className={styles.gaugeWrap}>
                        <svg width="112" height="112" viewBox="0 0 112 112" className={styles.gaugeSvg}>
                            <circle
                                cx="56"
                                cy="56"
                                r={radius}
                                fill="none"
                                stroke="var(--border-hairline)"
                                strokeWidth="8"
                            />
                            <motion.circle
                                cx="56"
                                cy="56"
                                r={radius}
                                fill="none"
                                stroke={isFraud ? 'var(--accent-fraud)' : 'var(--accent-safe)'}
                                strokeWidth="8"
                                strokeLinecap="round"
                                strokeDasharray={circumference}
                                initial={{ strokeDashoffset: circumference }}
                                animate={{ strokeDashoffset }}
                                transition={{ duration: 0.85, ease: [0.16, 1, 0.3, 1] }}
                                transform="rotate(-90 56 56)"
                            />
                        </svg>
                        <div className={styles.gaugeCenter}>
                            <span className={`${styles.gaugeNum} mono-num`}>
                                {score.toFixed(1)}%
                            </span>
                            <span className={`${styles.gaugeLabel} mono-num`}>RISK</span>
                        </div>
                    </div>

                    {/* Editorial Verdict Summary */}
                    <div className={styles.verdictText}>
                        <h2 className={styles.verdictTitle}>
                            {isFraud
                                ? 'High-Probability Fraud Signal'
                                : 'Transaction Within Normal Bounds'}
                        </h2>
                        <p className={styles.verdictDesc}>
                            {isFraud
                                ? `Model assigned a ${score}% fraud probability, exceeding the ${threshold}% clearinghouse threshold. Recommend immediate hold & manual review.`
                                : `Model assigned a ${score}% fraud probability, remaining safely below the ${threshold}% intervention cutoff.`}
                        </p>
                    </div>
                </div>

                {/* Comparison Bar */}
                <div className={styles.barBox}>
                    <div className={styles.barTrack}>
                        <motion.div
                            className={`${styles.barFill} ${isFraud ? styles.barFraud : styles.barSafe}`}
                            initial={{ width: 0 }}
                            animate={{ width: `${clampedScore}%` }}
                            transition={{ duration: 0.7, ease: 'easeOut' }}
                        />
                        <div
                            className={styles.thresholdMarker}
                            style={{ left: `${Math.min(Math.max(threshold, 1), 99)}%` }}
                            title={`Decision threshold: ${threshold}%`}
                        />
                    </div>
                    <div className={`${styles.barMeta} mono-num`}>
                        <span>0%</span>
                        <span>THRESHOLD: {threshold}%</span>
                        <span>100%</span>
                    </div>
                </div>
            </motion.div>
        </div>
    )
}
