import { useMemo, useState } from 'react'
import { api } from '../api.js'
import { formatPrice, formatTime } from '../format.js'
import { usePolling } from '../hooks/usePolling.js'

export default function TickLabPage() {
  const universe = usePolling(() => api.nifty50(), 0, [])
  const [instrumentKey, setInstrumentKey] = useState('')
  const [price, setPrice] = useState('100.50')
  const [volume, setVolume] = useState('10')
  const [result, setResult] = useState(null)
  const [error, setError] = useState(null)
  const [busy, setBusy] = useState(false)

  const options = universe.data || []
  const selected = useMemo(
    () => instrumentKey || options[0]?.instrumentKey || '',
    [instrumentKey, options],
  )

  async function submit(event) {
    event.preventDefault()
    setBusy(true)
    setError(null)
    try {
      const quote = await api.tick({
        instrumentKey: selected,
        price: Number(price),
        volume: Number(volume),
        timestamp: new Date().toISOString(),
      })
      setResult(quote)
    } catch (err) {
      setError(err)
    } finally {
      setBusy(false)
    }
  }

  return (
    <section className="card narrow">
      <h1>Tick lab</h1>
      <p className="muted">
        Posts a manual tick to <code>/api/market/ticks</code>. The backend stores the latest price and updates 1-minute
        candles.
      </p>
      <form className="form" onSubmit={submit}>
        <label>
          Instrument
          <select value={selected} onChange={(event) => setInstrumentKey(event.target.value)}>
            {options.map((item) => (
              <option key={item.instrumentKey} value={item.instrumentKey}>
                {item.symbol} — {item.name}
              </option>
            ))}
          </select>
        </label>
        <label>
          Price
          <input value={price} onChange={(event) => setPrice(event.target.value)} inputMode="decimal" />
        </label>
        <label>
          Volume
          <input value={volume} onChange={(event) => setVolume(event.target.value)} inputMode="numeric" />
        </label>
        <button type="submit" className="primary" disabled={busy || !selected}>
          {busy ? 'Sending…' : 'Send tick'}
        </button>
      </form>
      {error ? <p className="error-text">{error.message}</p> : null}
      {result ? (
        <dl className="details">
          <div>
            <dt>Instrument</dt>
            <dd className="mono">{result.instrumentKey}</dd>
          </div>
          <div>
            <dt>Last price</dt>
            <dd>{formatPrice(result.lastPrice)}</dd>
          </div>
          <div>
            <dt>As of</dt>
            <dd>{formatTime(result.asOf)}</dd>
          </div>
        </dl>
      ) : null}
    </section>
  )
}
