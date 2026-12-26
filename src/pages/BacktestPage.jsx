import { useState } from 'react'
import { api } from '../api.js'
import { formatNumber, formatPct, formatPrice } from '../format.js'
import { usePolling } from '../hooks/usePolling.js'

export default function BacktestPage() {
  const universe = usePolling(() => api.nifty50(), 0, [])
  const [symbol, setSymbol] = useState('RELIANCE')
  const [timeframe, setTimeframe] = useState('M5')
  const [from, setFrom] = useState('')
  const [to, setTo] = useState('')
  const [busy, setBusy] = useState(false)
  const [result, setResult] = useState(null)
  const [error, setError] = useState(null)

  async function run(event) {
    event.preventDefault()
    setBusy(true)
    setError(null)
    try {
      const payload = { symbol, timeframe }
      if (from) payload.from = from
      if (to) payload.to = to
      setResult(await api.backtest(payload))
    } catch (err) {
      setError(err)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="stack">
      <section className="card">
        <h1>Backtesting</h1>
        <p className="muted">Walks closed candles with the RSI/MACD signal rules.</p>
        <form className="screener-form wide" onSubmit={run}>
          <label>
            Symbol
            <select value={symbol} onChange={(event) => setSymbol(event.target.value)}>
              {(universe.data || []).map((item) => (
                <option key={item.instrumentKey} value={item.symbol}>
                  {item.symbol}
                </option>
              ))}
            </select>
          </label>
          <label>
            Timeframe
            <select value={timeframe} onChange={(event) => setTimeframe(event.target.value)}>
              <option>M1</option>
              <option>M5</option>
              <option>M10</option>
              <option>M15</option>
            </select>
          </label>
          <label>
            From
            <input type="date" value={from} onChange={(event) => setFrom(event.target.value)} />
          </label>
          <label>
            To
            <input type="date" value={to} onChange={(event) => setTo(event.target.value)} />
          </label>
          <button type="submit" className="primary" disabled={busy}>
            {busy ? 'Running…' : 'Run backtest'}
          </button>
        </form>
        {error ? <p className="error-text">{error.message}</p> : null}
      </section>
      {result ? (
        <section className="kpi-grid">
          <article className="card kpi">
            <span>Candles</span>
            <strong>{result.candles}</strong>
          </article>
          <article className="card kpi">
            <span>Trades</span>
            <strong>{result.trades}</strong>
          </article>
          <article className="card kpi">
            <span>Win rate</span>
            <strong>{formatPct(result.winRate)}</strong>
          </article>
          <article className="card kpi">
            <span>Net P&L</span>
            <strong>{formatPrice(result.netPnl)}</strong>
          </article>
          <article className="card kpi">
            <span>Max drawdown</span>
            <strong>{formatNumber(result.maxDrawdownPct)}%</strong>
          </article>
        </section>
      ) : null}
    </div>
  )
}
