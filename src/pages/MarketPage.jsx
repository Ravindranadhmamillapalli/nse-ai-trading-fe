import QuoteTable from '../components/QuoteTable.jsx'
import { api } from '../api.js'
import { formatPct } from '../format.js'
import { usePolling } from '../hooks/usePolling.js'

export default function MarketPage() {
  const overview = usePolling(() => api.overview('M5'), 5000, [])
  const quotes = usePolling(() => api.quotes('M5'), 5000, [])
  const data = overview.data

  return (
    <div className="stack">
      <section className="hero-row">
        <div>
          <h1>Market Overview</h1>
          <p>Breadth, gainers, losers, and volume leaders from stored ticks and candles.</p>
        </div>
      </section>
      {overview.error ? <p className="error-text">{overview.error.message}</p> : null}
      <section className="kpi-grid">
        <article className="card kpi">
          <span>Quoted</span>
          <strong>{data?.quoted ?? '—'}</strong>
        </article>
        <article className="card kpi">
          <span>Advances</span>
          <strong className="buy">{data?.advances ?? '—'}</strong>
        </article>
        <article className="card kpi">
          <span>Declines</span>
          <strong className="sell">{data?.declines ?? '—'}</strong>
        </article>
        <article className="card kpi">
          <span>Advance %</span>
          <strong>{formatPct(data?.advancePct)}</strong>
        </article>
      </section>
      <div className="split">
        <section className="card">
          <h2>Gainers</h2>
          <QuoteTable rows={data?.gainers} empty="No gainers yet." />
        </section>
        <section className="card">
          <h2>Losers</h2>
          <QuoteTable rows={data?.losers} empty="No losers yet." />
        </section>
      </div>
      <section className="card">
        <h2>Nifty 50 quotes</h2>
        {quotes.error ? <p className="error-text">{quotes.error.message}</p> : null}
        <QuoteTable rows={quotes.data} empty="No quotes yet." />
      </section>
    </div>
  )
}
