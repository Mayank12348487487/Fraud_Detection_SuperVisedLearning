import { motion, AnimatePresence } from 'framer-motion'
import { FiClock, FiAlertOctagon, FiCheckCircle } from 'react-icons/fi'
import {
    ResponsiveContainer,
    AreaChart,
    Area,
    XAxis,
    YAxis,
    Tooltip,
    ReferenceLine,
} from 'recharts'
import styles from './HistoryPanel.module.css'

export default function HistoryPanel({ history }) {
    if (history.length === 0) return null

    // Reverse chronologically for trend chart (oldest -> newest)
    const chartData = [...history]
        .slice(0, 12)
        .reverse()
        .map((item, idx) => ({
            index: `#${idx + 1}`,
            score: item.fraudScore ?? (item.isFraud ? 85 : 2),
            type: item.type,
        }))

    return (
        <motion.div
            className={styles.panel}
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35 }}
        >
            <div className={styles.panelHeader}>
                <div className={styles.headLeft}>
                    <FiClock className={styles.panelIcon} />
                    <h3 className={styles.panelTitle}>Audit Trail</h3>
                </div>
                <span className={`${styles.count} mono-num`}>{history.length} LOGGED</span>
            </div>

            {chartData.length >= 2 && (
                <div className={styles.chartWrap}>
                    <div className={`${styles.chartLabel} mono-num`}>
                        RISK SCORE TIMELINE (%)
                    </div>
                    <ResponsiveContainer width="100%" height={110}>
                        <AreaChart data={chartData} margin={{ top: 6, right: 8, left: -24, bottom: 0 }}>
                            <defs>
                                <linearGradient id="riskGrad" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor="var(--accent-primary)" stopOpacity={0.35} />
                                    <stop offset="95%" stopColor="var(--accent-primary)" stopOpacity={0.0} />
                                </linearGradient>
                            </defs>
                            <XAxis
                                dataKey="index"
                                tick={{ fontSize: 10, fill: 'var(--text-muted)' }}
                                axisLine={false}
                                tickLine={false}
                            />
                            <YAxis
                                domain={[0, 100]}
                                tick={{ fontSize: 10, fill: 'var(--text-muted)' }}
                                axisLine={false}
                                tickLine={false}
                            />
                            <ReferenceLine
                                y={10}
                                stroke="var(--accent-fraud)"
                                strokeDasharray="3 3"
                                strokeOpacity={0.6}
                            />
                            <Tooltip
                                contentStyle={{
                                    background: 'var(--bg-surface)',
                                    border: '1px solid var(--border-strong)',
                                    borderRadius: '8px',
                                    fontSize: '12px',
                                    fontFamily: 'var(--font-mono)',
                                    color: 'var(--text-primary)',
                                }}
                                formatter={(val) => [`${Number(val).toFixed(2)}%`, 'Risk']}
                            />
                            <Area
                                type="monotone"
                                dataKey="score"
                                stroke="var(--accent-primary)"
                                strokeWidth={2}
                                fillOpacity={1}
                                fill="url(#riskGrad)"
                            />
                        </AreaChart>
                    </ResponsiveContainer>
                </div>
            )}

            <ul className={styles.list}>
                <AnimatePresence initial={false}>
                    {history.map((item) => (
                        <motion.li
                            key={item.id}
                            className={`${styles.item} ${item.isFraud ? styles.itemFraud : styles.itemSafe}`}
                            initial={{ opacity: 0, x: -12 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, height: 0 }}
                            transition={{ duration: 0.25 }}
                        >
                            <span className={styles.itemIcon}>
                                {item.isFraud ? (
                                    <FiAlertOctagon className={styles.iconFraud} />
                                ) : (
                                    <FiCheckCircle className={styles.iconSafe} />
                                )}
                            </span>

                            <div className={styles.itemInfo}>
                                <span className={`${styles.itemType} mono-num`}>{item.type}</span>
                                <span className={`${styles.itemAmount} mono-num`}>
                                    ${Number(item.amount).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                                </span>
                            </div>

                            <div className={styles.itemRight}>
                                <span className={`${styles.badge} mono-num ${item.isFraud ? styles.badgeFraud : styles.badgeSafe}`}>
                                    {item.isFraud ? 'FRAUD' : 'SAFE'}
                                    {item.fraudScore != null ? ` · ${item.fraudScore}%` : ''}
                                </span>
                                <span className={`${styles.time} mono-num`}>{item.timestamp}</span>
                            </div>
                        </motion.li>
                    ))}
                </AnimatePresence>
            </ul>
        </motion.div>
    )
}
