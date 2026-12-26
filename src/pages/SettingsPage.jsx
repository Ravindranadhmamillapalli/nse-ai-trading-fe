import TickLabPage from './TickLabPage.jsx'
import { api } from '../api.js'
import { usePolling } from '../hooks/usePolling.js'

export default function SettingsPage() {
  const settings = usePolling(() => api.settings(), 0, [])
  const broker = usePolling(() => api.brokerSettings(), 0, [])

  return (
    <div className="stack">
      <section className="card">
        <h1>Settings</h1>
        <p className="muted">Application flags only. Secrets are never returned.</p>
        {settings.error ? <p className="error-text">{settings.error.message}</p> : null}
        <dl className="details">
          <div>
            <dt>Market open</dt>
            <dd>{settings.data ? String(settings.data.marketOpen) : '—'}</dd>
          </div>
          <div>
            <dt>Live enabled</dt>
            <dd>{settings.data ? String(settings.data.liveEnabled) : '—'}</dd>
          </div>
          <div>
            <dt>Predictor</dt>
            <dd>{settings.data ? String(settings.data.predictorAvailable) : '—'}</dd>
          </div>
          <div>
            <dt>Timeframes</dt>
            <dd>{(settings.data?.timeframes || []).join(', ') || '—'}</dd>
          </div>
        </dl>
      </section>
      <section className="card">
        <h2>Broker configuration</h2>
        {broker.error ? <p className="error-text">{broker.error.message}</p> : null}
        <dl className="details">
          <div>
            <dt>Analytics token configured</dt>
            <dd>{broker.data ? String(broker.data.analyticsTokenConfigured) : '—'}</dd>
          </div>
          <div>
            <dt>OAuth configured</dt>
            <dd>{broker.data ? String(broker.data.oauthConfigured) : '—'}</dd>
          </div>
          <div>
            <dt>Live enabled</dt>
            <dd>{broker.data ? String(broker.data.liveEnabled) : '—'}</dd>
          </div>
        </dl>
      </section>
      <TickLabPage />
    </div>
  )
}
