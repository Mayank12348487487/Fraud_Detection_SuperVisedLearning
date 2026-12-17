import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import {
    FiArrowRight, FiRotateCcw, FiZap, FiActivity
} from 'react-icons/fi'
import ChannelArtifact3D from './ChannelArtifact3D'
import styles from './TransactionForm.module.css'

const TRANSACTION_TYPES = [
    { label: 'Cash Out', value: 'CASH_OUT', code: 'CSH' },
    { label: 'Transfer', value: 'TRANSFER', code: 'TRF' },
    { label: 'Payment', value: 'PAYMENT', code: 'PAY' },
    { label: 'Debit', value: 'DEBIT', code: 'DBT' },
]

const PRESETS = [
    {
        name: 'Normal Payment',
        tone: 'safe',
        data: {
            step: '12',
            amount: '245.50',
            oldbalanceOrg: '4820.00',
            newbalanceOrig: '4574.50',
            oldbalanceDest: '1200.00',
            newbalanceDest: '1445.50',
            txType: 'PAYMENT',
        },
    },
    {
        name: 'Account Drain',
        tone: 'fraud',
        data: {
            step: '214',
            amount: '350000.00',
            oldbalanceOrg: '350000.00',
            newbalanceOrig: '0.00',
            oldbalanceDest: '0.00',
            newbalanceDest: '0.00',
            txType: 'TRANSFER',
        },
    },
    {
        name: 'Cash-Out Sweep',
        tone: 'warn',
        data: {
            step: '98',
            amount: '185000.00',
            oldbalanceOrg: '185000.00',
            newbalanceOrig: '0.00',
            oldbalanceDest: '14200.00',
            newbalanceDest: '199200.00',
            txType: 'CASH_OUT',
        },
    },
]

const defaultForm = {
    step: '1',
    amount: '',
    oldbalanceOrg: '',
    newbalanceOrig: '',
    oldbalanceDest: '',
    newbalanceDest: '',
    txType: 'CASH_OUT',
}

export default function TransactionForm({ onSubmit, onDraftChange, loading, theme }) {
    const [form, setForm] = useState(defaultForm)

    const amountNum = parseFloat(form.amount) || 0
    const oldOrigNum = parseFloat(form.oldbalanceOrg) || 0
    const newOrigNum = parseFloat(form.newbalanceOrig) || 0
    const oldDestNum = parseFloat(form.oldbalanceDest) || 0
    const newDestNum = parseFloat(form.newbalanceDest) || 0

    // Mirrors backend feature engineering in main.py
    const balanceError = oldOrigNum - amountNum - newOrigNum
    const amountLog = Math.log1p(Math.max(amountNum, 0))
    const destDelta = newDestNum - oldDestNum

    useEffect(() => {
        onDraftChange?.({
            txType: form.txType,
            amount: amountNum,
            balanceError,
        })
    }, [form.txType, amountNum, balanceError, onDraftChange])

    const set = (field) => (e) =>
        setForm((f) => ({ ...f, [field]: e.target.value }))

    const handleSubmit = async (e) => {
        e.preventDefault()
        const { txType, ...rest } = form
        await onSubmit({
            step: parseInt(rest.step, 10) || 1,
            amount: parseFloat(rest.amount) || 0,
            oldbalanceOrg: parseFloat(rest.oldbalanceOrg) || 0,
            newbalanceOrig: parseFloat(rest.newbalanceOrig) || 0,
            oldbalanceDest: parseFloat(rest.oldbalanceDest) || 0,
            newbalanceDest: parseFloat(rest.newbalanceDest) || 0,
            type_CASH_OUT: txType === 'CASH_OUT' ? 1 : 0,
            type_TRANSFER: txType === 'TRANSFER' ? 1 : 0,
            type_PAYMENT: txType === 'PAYMENT' ? 1 : 0,
            type_DEBIT: txType === 'DEBIT' ? 1 : 0,
        })
    }

    const hasMismatch = Math.abs(balanceError) > 0.01 && (amountNum > 0 || oldOrigNum > 0)

    return (
        <motion.div
            className={styles.card}
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
        >
            <div className={styles.cardHeader}>
                <div>
                    <span className={`${styles.eyebrow} mono-num`}>ENTRY DOSSIER // 12 FEATURES</span>
                    <h2 className={styles.cardTitle}>Transaction Parameters</h2>
                    <p className={styles.cardSub}>
                        Configure clearinghouse fields or load a forensic scenario.
                    </p>
                </div>

                <ChannelArtifact3D txType={form.txType} theme={theme} />
            </div>

            {/* Quick Presets */}
            <div className={styles.presetRow}>
                <span className={`${styles.presetTag} mono-num`}>
                    <FiZap /> PRESETS
                </span>
                <div className={styles.presetList}>
                    {PRESETS.map((p) => (
                        <button
                            key={p.name}
                            type="button"
                            className={`${styles.presetBtn} ${styles[`preset_${p.tone}`]}`}
                            onClick={() => setForm(p.data)}
                        >
                            {p.name}
                        </button>
                    ))}
                    <button
                        type="button"
                        className={styles.clearBtn}
                        onClick={() => setForm(defaultForm)}
                        title="Clear fields"
                    >
                        <FiRotateCcw />
                    </button>
                </div>
            </div>

            <form onSubmit={handleSubmit} className={styles.form}>
                {/* Segmented Channel Switcher */}
                <div className={styles.fieldGroup}>
                    <label className={styles.label}>Clearing Channel</label>
                    <div className={styles.typeGrid}>
                        {TRANSACTION_TYPES.map((t) => {
                            const active = form.txType === t.value
                            return (
                                <button
                                    key={t.value}
                                    type="button"
                                    className={`${styles.typeBtn} ${active ? styles.typeBtnActive : ''}`}
                                    onClick={() => setForm((f) => ({ ...f, txType: t.value }))}
                                >
                                    {active && (
                                        <motion.span
                                            layoutId="activeChannelPill"
                                            className={styles.typePill}
                                            transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                                        />
                                    )}
                                    <span className={`${styles.typeCode} mono-num`}>{t.code}</span>
                                    <span className={styles.typeLabel}>{t.label}</span>
                                </button>
                            )
                        })}
                    </div>
                </div>

                {/* Step & Amount */}
                <div className={styles.twoCol}>
                    <InputField
                        label="Time Step (Hr)"
                        hint="1 – 744 (1-month window)"
                        id="step"
                        type="number"
                        min="1"
                        placeholder="e.g. 1"
                        value={form.step}
                        onChange={set('step')}
                    />
                    <InputField
                        label="Amount (USD)"
                        hint="Principal transferred"
                        id="amount"
                        type="number"
                        min="0"
                        step="0.01"
                        placeholder="e.g. 9000.00"
                        value={form.amount}
                        onChange={set('amount')}
                        required
                    />
                </div>

                {/* Sender Balances */}
                <div className={styles.sectionDivider}>
                    <span>Originator Account</span>
                    <span className="mono-num">SENDER</span>
                </div>
                <div className={styles.twoCol}>
                    <InputField
                        label="Opening Balance"
                        id="oldbalanceOrg"
                        type="number"
                        min="0"
                        step="0.01"
                        placeholder="10000.00"
                        value={form.oldbalanceOrg}
                        onChange={set('oldbalanceOrg')}
                    />
                    <InputField
                        label="Closing Balance"
                        id="newbalanceOrig"
                        type="number"
                        min="0"
                        step="0.01"
                        placeholder="1000.00"
                        value={form.newbalanceOrig}
                        onChange={set('newbalanceOrig')}
                    />
                </div>

                {/* Recipient Balances */}
                <div className={styles.sectionDivider}>
                    <span>Beneficiary Account</span>
                    <span className="mono-num">RECIPIENT</span>
                </div>
                <div className={styles.twoCol}>
                    <InputField
                        label="Opening Balance"
                        id="oldbalanceDest"
                        type="number"
                        min="0"
                        step="0.01"
                        placeholder="0.00"
                        value={form.oldbalanceDest}
                        onChange={set('oldbalanceDest')}
                    />
                    <InputField
                        label="Closing Balance"
                        id="newbalanceDest"
                        type="number"
                        min="0"
                        step="0.01"
                        placeholder="9000.00"
                        value={form.newbalanceDest}
                        onChange={set('newbalanceDest')}
                    />
                </div>

                {/* Live Engineered Feature Telemetry */}
                <div className={styles.telemetryStrip}>
                    <div className={styles.telemetryHead}>
                        <FiActivity />
                        <span className="mono-num">DERIVED MODEL FEATURES</span>
                    </div>
                    <div className={styles.telemetryGrid}>
                        <div className={styles.teleItem}>
                            <span className={styles.teleKey}>balance_error</span>
                            <span
                                className={`${styles.teleVal} mono-num ${
                                    hasMismatch ? styles.teleWarn : ''
                                }`}
                            >
                                {balanceError >= 0 ? '+' : ''}
                                {balanceError.toLocaleString(undefined, { maximumFractionDigits: 2 })}
                            </span>
                        </div>
                        <div className={styles.teleItem}>
                            <span className={styles.teleKey}>amount_log</span>
                            <span className={`${styles.teleVal} mono-num`}>
                                {amountLog.toFixed(3)}
                            </span>
                        </div>
                        <div className={styles.teleItem}>
                            <span className={styles.teleKey}>dest_delta</span>
                            <span className={`${styles.teleVal} mono-num`}>
                                {destDelta >= 0 ? '+' : ''}
                                {destDelta.toLocaleString(undefined, { maximumFractionDigits: 2 })}
                            </span>
                        </div>
                    </div>
                </div>

                <motion.button
                    type="submit"
                    className={styles.submitBtn}
                    disabled={loading}
                    whileHover={loading ? {} : { y: -2 }}
                    whileTap={loading ? {} : { x: 2, y: 2 }}
                >
                    {loading ? (
                        <>
                            <span className={styles.btnSpinner} />
                            <span>Running Forensic Scoring…</span>
                        </>
                    ) : (
                        <>
                            <span>Execute Risk Inspection</span>
                            <FiArrowRight />
                        </>
                    )}
                </motion.button>
            </form>
        </motion.div>
    )
}

function InputField({ label, hint, id, ...props }) {
    return (
        <div className={styles.fieldGroup}>
            <div className={styles.labelRow}>
                <label htmlFor={id} className={styles.label}>
                    {label}
                </label>
                {hint && <span className={styles.hint}>{hint}</span>}
            </div>
            <input id={id} {...props} />
        </div>
    )
}
