import { api } from '../api.js'
import { usePolling } from '../hooks/usePolling.js'

export default function AboutPage() {
  const about = usePolling(() => api.about(), 0, [])
  const data = about.data

  return (
    <section className="card narrow">
      <h1>{data?.name || 'StockAI'}</h1>
      <p className="muted">{data?.description}</p>
      {about.error ? <p className="error-text">{about.error.message}</p> : null}
      <dl className="details">
        <div>
          <dt>Version</dt>
          <dd>{data?.version || '—'}</dd>
        </div>
        <div>
          <dt>Universe</dt>
          <dd>{data?.universe || '—'}</dd>
        </div>
        <div>
          <dt>Login required</dt>
          <dd>{data ? String(data.loginRequired) : '—'}</dd>
        </div>
      </dl>
    </section>
  )
}
