import { useState, useCallback, useEffect } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import Header from './components/Header'
import StatsBar from './components/StatsBar'
import TransactionForm from './components/TransactionForm'
import VaultCore3D from './components/VaultCore3D'
import ResultCard from './components/ResultCard'
import HistoryPanel from './components/HistoryPanel'
import './App.css'

const API_URL =
    import.meta.env.VITE_API_URL ||
    'https://fraud-detection-supervisedlearning.onrender.com/predict'

function App() {
    const [theme, setTheme] = useState('paper')
    const [result, setResult] = useState(null)
    const [loading, setLoading] = useState(false)
    const [history, setHistory] = useState([])
    const [error, setError] = useState(null)
    const [draft, setDraft] = useState({
        txType: 'CASH_OUT',
        amount: 0,
        balanceError: 0,
    })

    useEffect(() => {
        document.documentElement.setAttribute('data-theme', theme)
    }, [theme])

    const toggleTheme = useCallback(() => {
        setTheme((prev) => (prev === 'paper' ? 'obsidian' : 'paper'))
    }, [])

    const handlePredict = useCallback(async (formData) => {
        setLoading(true)
        setError(null)
        setResult(null)
        try {
            const res = await fetch(API_URL, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(formData),
            })
            if (!res.ok) throw new Error(`Server error: ${res.status}`)
            const data = await res.json()
            const stampedResult = { ...data, inspectedAt: Date.now() }
            setResult(stampedResult)

            const txType = formData.type_TRANSFER
                ? 'TRANSFER'
                : formData.type_CASH_OUT
                    ? 'CASH_OUT'
                    : formData.type_PAYMENT
                        ? 'PAYMENT'
                        : 'DEBIT'

            setHistory((prev) => [
                {
                    id: Date.now(),
                    amount: formData.amount,
                    type: txType,
                    isFraud: data.isFraud,
                    fraudScore: data.fraudScore,
                    timestamp: new Date().toLocaleTimeString([], {
                        hour: '2-digit',
                        minute: '2-digit',
                        second: '2-digit',
                    }),
                },
                ...prev.slice(0, 19),
            ])
        } catch (err) {
            setError(err.message)
        } finally {
            setLoading(false)
        }
    }, [])

    const totalChecked = history.length
    const fraudCount = history.filter((h) => h.isFraud).length
    const safeCount = totalChecked - fraudCount

    return (
        <div className="app-shell">
            <div className="drafting-grid" />
            <div className="grain-overlay" />

            <div className="app-content">
                <Header theme={theme} onToggleTheme={toggleTheme} />

                <StatsBar total={totalChecked} fraud={fraudCount} safe={safeCount} />

                <main className="main-grid">
                    {/* Left: Transaction Dossier Form */}
                    <section className="form-section">
                        <TransactionForm
                            onSubmit={handlePredict}
                            onDraftChange={setDraft}
                            loading={loading}
                            theme={theme}
                        />

                        <AnimatePresence>
                            {error && (
                                <motion.div
                                    className="error-banner mono-num"
                                    initial={{ opacity: 0, y: 8 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0, y: -8 }}
                                >
                                    <span>ERR // {error}</span>
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </section>

                    {/* Right: Interactive 3D Forensic Stage + Verdict + Audit Trail */}
                    <section className="results-section">
                        <VaultCore3D
                            theme={theme}
                            loading={loading}
                            result={result}
                            txType={draft.txType}
                            amount={draft.amount}
                            balanceError={draft.balanceError}
                        />

                        <AnimatePresence mode="wait">
                            {result !== null && !loading && (
                                <ResultCard key={result.inspectedAt} result={result} />
                            )}

                            {loading && (
                                <motion.div
                                    key="scanning"
                                    className="idle-box"
                                    initial={{ opacity: 0, y: 8 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0, y: -8 }}
                                >
                                    <div className="spinner-ring" />
                                    <p className="idle-title">Evaluating Feature Vector…</p>
                                    <p className="idle-sub mono-num">
                                        COMPUTING LOG-AMOUNT &amp; LEDGER PARITY
                                    </p>
                                </motion.div>
                            )}

                            {!loading && result === null && (
                                <motion.div
                                    key="standby"
                                    className="idle-box"
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    exit={{ opacity: 0 }}
                                >
                                    <span className="idle-eyebrow mono-num">AWAITING SUBMISSION</span>
                                    <p className="idle-title">Interactive 3D Forensic Stage</p>
                                    <p className="idle-sub">
                                        Drag the 3D clearinghouse core above or select a preset scenario on the left to inspect risk telemetry.
                                    </p>
                                </motion.div>
                            )}
                        </AnimatePresence>

                        <HistoryPanel history={history} />
                    </section>
                </main>
            </div>
        </div>
    )
}

export default App
