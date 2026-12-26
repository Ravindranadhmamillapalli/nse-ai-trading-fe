import { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import QuoteTable from '../components/QuoteTable.jsx'
import { api } from '../api.js'
import { usePolling } from '../hooks/usePolling.js'

export default function ScreenerPage() {
  const [params] = useSearchParams()
  const settings = usePolling(() => api.settings(), 0, [])
  const [q, setQ] = useState(params.get('q') || '')
  const [sector, setSector] = useState('')
  const [action, setAction] = useState('')
  const [minChange, setMinChange] = useState('')
  const [maxChange, setMaxChange] = useState('')
  const [filters, setFilters] = useState({
    q: params.get('q') || '',
    sector: '',
    action: '',
    minChange: '',
    maxChange: '',
  })

  const results = usePolling(() => api.screener(filters), 8000, [JSON.stringify(filters)])
  const sectors = settings.data?.sectors || []

  const count = useMemo(() => (results.data || []).length, [results.data])

  function apply(event) {
    event.preventDefault()
    setFilters({ q, sector, action, minChange, maxChange })
  }

  return (
    <div className="stack">
      <section className="card">
        <div className="card-head">
          <div>
            <h1>Stock Screener</h1>
            <p>Filter by name, sector, signal, and change %.</p>
          </div>
        </div>
        <form className="screener-form wide" onSubmit={apply}>
          <label>
            Search
            <input value={q} onChange={(event) => setQ(event.target.value)} placeholder="RELIANCE" />
          </label>
          <label>
            Sector
            <select value={sector} onChange={(event) => setSector(event.target.value)}>
              <option value="">All</option>
              {sectors.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </label>
          <label>
            Signal
            <select value={action} onChange={(event) => setAction(event.target.value)}>
              <option value="">All</option>
              <option value="BUY">BUY</option>
              <option value="SELL">SELL</option>
              <option value="HOLD">HOLD</option>
            </select>
          </label>
          <label>
            Min change
            <input value={minChange} onChange={(event) => setMinChange(event.target.value)} inputMode="decimal" />
          </label>
          <label>
            Max change
            <input value={maxChange} onChange={(event) => setMaxChange(event.target.value)} inputMode="decimal" />
          </label>
          <button type="submit" className="primary">
            Apply filters
          </button>
        </form>
      </section>
      <section className="card">
        <h2>Results ({count})</h2>
        {results.error ? <p className="error-text">{results.error.message}</p> : null}
        <QuoteTable rows={results.data} empty="No stocks match these filters." />
      </section>
    </div>
  )
}
