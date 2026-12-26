import { api } from '../api.js'
import { formatPrice, formatTime } from '../format.js'
import { usePolling } from '../hooks/usePolling.js'

export default function ReportsPage() {
  const report = usePolling(() => api.reports(), 0, [])
  const data = report.data

  function download() {
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = 'stockai-report.json'
    link.click()
    URL.revokeObjectURL(url)
  }

  return (
    <section className="card">
      <div className="card-head">
        <div>
          <h1>Reports</h1>
          <p>Portfolio, performance, and orders snapshot.</p>
        </div>
        <button type="button" className="primary" onClick={download} disabled={!data}>
          Download JSON
        </button>
      </div>
      {report.error ? <p className="error-text">{report.error.message}</p> : null}
      {data ? (
        <dl className="details">
          <div>
            <dt>Generated</dt>
            <dd>{formatTime(data.generatedAt)}</dd>
          </div>
          <div>
            <dt>Equity</dt>
            <dd>{formatPrice(data.portfolio?.equity)}</dd>
          </div>
          <div>
            <dt>Win rate</dt>
            <dd>{data.performance?.winRate ?? '—'}</dd>
          </div>
          <div>
            <dt>Orders</dt>
            <dd>{(data.orders || []).length}</dd>
          </div>
        </dl>
      ) : report.loading ? (
        <p className="muted">Loading report…</p>
      ) : null}
    </section>
  )
}
