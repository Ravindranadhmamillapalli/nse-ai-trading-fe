import { api } from '../api.js'
import { formatPct } from '../format.js'
import { usePolling } from '../hooks/usePolling.js'

export default function SectorsPage() {
  const sectors = usePolling(() => api.sectors('M5'), 8000, [])

  return (
    <section className="card">
      <div className="card-head">
        <div>
          <h1>Sector Analysis</h1>
          <p>Nifty 50 sector weights and average change.</p>
        </div>
      </div>
      {sectors.error ? <p className="error-text">{sectors.error.message}</p> : null}
      <div className="sector-grid">
        {(sectors.data || []).map((slice) => (
          <article key={slice.sector} className="sector-card">
            <strong>{slice.sector}</strong>
            <span>{slice.constituents} stocks · {formatPct(slice.weight)}</span>
            <em className={Number(slice.changePct) >= 0 ? 'buy' : 'sell'}>{formatPct(slice.changePct)}</em>
            <div className="bar">
              <i style={{ width: `${Math.min(Number(slice.weight) || 0, 100)}%` }} />
            </div>
          </article>
        ))}
      </div>
    </section>
  )
}
