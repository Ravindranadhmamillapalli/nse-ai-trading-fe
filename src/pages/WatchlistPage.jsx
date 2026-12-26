import { useState } from 'react'
import QuoteTable from '../components/QuoteTable.jsx'
import { api } from '../api.js'
import { usePolling } from '../hooks/usePolling.js'

export default function WatchlistPage() {
  const watchlist = usePolling(() => api.watchlist('M5'), 5000, [])
  const universe = usePolling(() => api.nifty50(), 0, [])
  const [symbol, setSymbol] = useState('RELIANCE')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState(null)

  async function add(event) {
    event.preventDefault()
    setBusy(true)
    setError(null)
    try {
      await api.addWatch(symbol)
      watchlist.setData(await api.watchlist('M5'))
    } catch (err) {
      setError(err)
    } finally {
      setBusy(false)
    }
  }

  async function remove(rowSymbol) {
    setBusy(true)
    setError(null)
    try {
      await api.removeWatch(rowSymbol)
      watchlist.setData(await api.watchlist('M5'))
    } catch (err) {
      setError(err)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="stack">
      <section className="card">
        <div className="card-head">
          <div>
            <h1>My Watchlist</h1>
            <p>Defaults to RELIANCE, TCS, INFY, HDFCBANK, and ICICIBANK.</p>
          </div>
        </div>
        <form className="screener-form" onSubmit={add}>
          <label>
            Add stock
            <select value={symbol} onChange={(event) => setSymbol(event.target.value)}>
              {(universe.data || []).map((item) => (
                <option key={item.instrumentKey} value={item.symbol}>
                  {item.symbol} — {item.name}
                </option>
              ))}
            </select>
          </label>
          <button type="submit" className="primary" disabled={busy}>
            Add
          </button>
        </form>
        {error ? <p className="error-text">{error.message}</p> : null}
        {watchlist.error ? <p className="error-text">{watchlist.error.message}</p> : null}
        <QuoteTable rows={watchlist.data} empty="Watchlist is empty." />
        <div className="chip-row">
          {(watchlist.data || []).map((row) => (
            <button key={row.symbol} type="button" className="ghost" onClick={() => remove(row.symbol)} disabled={busy}>
              Remove {row.symbol}
            </button>
          ))}
        </div>
      </section>
    </div>
  )
}
