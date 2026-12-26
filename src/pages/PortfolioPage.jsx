import { Link } from 'react-router-dom'
import SymbolMark from '../components/SymbolMark.jsx'
import { api } from '../api.js'
import { formatNumber, formatPct, formatPrice } from '../format.js'
import { usePolling } from '../hooks/usePolling.js'

export default function PortfolioPage() {
  const portfolio = usePolling(() => api.portfolio(), 5000, [])
  const pnl = usePolling(() => api.pnl(), 8000, [])
  const performance = usePolling(() => api.performance(), 8000, [])
  const snap = portfolio.data

  return (
    <div className="stack">
      <section className="hero-row">
        <div>
          <h1>Portfolio</h1>
          <p>Paper holdings, cash, P&L, and performance.</p>
        </div>
      </section>
      {portfolio.error ? <p className="error-text">{portfolio.error.message}</p> : null}
      <section className="kpi-grid">
        <article className="card kpi">
          <span>Equity</span>
          <strong>{formatPrice(snap?.equity)}</strong>
        </article>
        <article className="card kpi">
          <span>Cash</span>
          <strong>{formatPrice(snap?.cash)}</strong>
        </article>
        <article className="card kpi">
          <span>Holdings</span>
          <strong>{formatPrice(snap?.holdingsValue)}</strong>
        </article>
        <article className="card kpi">
          <span>Total P&L</span>
          <strong className={Number(snap?.totalPnl) >= 0 ? 'buy' : 'sell'}>
            {formatPrice(snap?.totalPnl)} ({formatPct(snap?.pnlPct)})
          </strong>
        </article>
      </section>
      <section className="card">
        <h2>Holdings</h2>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Symbol</th>
                <th className="num">Qty</th>
                <th className="num">Avg</th>
                <th className="num">Last</th>
                <th className="num">Value</th>
                <th className="num">P&L</th>
              </tr>
            </thead>
            <tbody>
              {(snap?.holdings || []).map((row) => (
                <tr key={row.instrumentKey}>
                  <td>
                    <Link className="symbol-cell" to={`/stocks/${row.symbol}`}>
                      <SymbolMark symbol={row.symbol} />
                      {row.symbol}
                    </Link>
                  </td>
                  <td className="num">{row.quantity}</td>
                  <td className="num">{formatPrice(row.avgPrice)}</td>
                  <td className="num">{formatPrice(row.lastPrice)}</td>
                  <td className="num">{formatPrice(row.marketValue)}</td>
                  <td className={`num ${Number(row.unrealizedPnl) >= 0 ? 'buy' : 'sell'}`}>{formatPrice(row.unrealizedPnl)}</td>
                </tr>
              ))}
              {!(snap?.holdings || []).length ? (
                <tr>
                  <td colSpan="6" className="muted">
                    No open holdings.
                  </td>
                </tr>
              ) : null}
            </tbody>
          </table>
        </div>
      </section>
      <div className="split">
        <section className="card">
          <h2>Profit & Loss</h2>
          <dl className="details">
            <div>
              <dt>Realized</dt>
              <dd>{formatPrice(pnl.data?.realizedPnl)}</dd>
            </div>
            <div>
              <dt>Unrealized</dt>
              <dd>{formatPrice(pnl.data?.unrealizedPnl)}</dd>
            </div>
            <div>
              <dt>Total</dt>
              <dd>{formatPrice(pnl.data?.totalPnl)}</dd>
            </div>
          </dl>
          <ul className="mover-list">
            {(pnl.data?.daily || []).map((point) => (
              <li key={point.date}>
                <span>{point.date}</span>
                <strong>{formatPrice(point.pnl)}</strong>
              </li>
            ))}
          </ul>
        </section>
        <section className="card">
          <h2>Performance</h2>
          <dl className="details">
            <div>
              <dt>Win rate</dt>
              <dd>{formatPct(performance.data?.winRate)}</dd>
            </div>
            <div>
              <dt>Closed trades</dt>
              <dd>{performance.data?.closedTrades ?? '—'}</dd>
            </div>
            <div>
              <dt>Wins / losses</dt>
              <dd>
                {performance.data?.wins ?? '—'} / {performance.data?.losses ?? '—'}
              </dd>
            </div>
            <div>
              <dt>Max drawdown</dt>
              <dd>{formatNumber(performance.data?.maxDrawdownPct)}%</dd>
            </div>
          </dl>
        </section>
      </div>
    </div>
  )
}
