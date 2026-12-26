import { api } from '../api.js'
import { usePolling } from '../hooks/usePolling.js'

export default function NewsPage() {
  const news = usePolling(() => api.news(), 15000, [])

  return (
    <section className="card">
      <div className="card-head">
        <div>
          <h1>News & Sentiment</h1>
          <p>The news feed stays empty until a news source is added.</p>
        </div>
      </div>
      {news.error ? <p className="error-text">{news.error.message}</p> : null}
      {!(news.data || []).length ? <p className="muted">No news items yet.</p> : null}
    </section>
  )
}
