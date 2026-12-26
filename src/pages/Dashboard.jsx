import { Link } from 'react-router-dom'
import CandleChart from '../components/CandleChart.jsx'
import QuoteTable from '../components/QuoteTable.jsx'
import SymbolMark from '../components/SymbolMark.jsx'
import { api } from '../api.js'
import { actionClass, formatPct, formatPrice } from '../format.js'
import { usePolling } from '../hooks/usePolling.js'

export default function Dashboard() {
  const board = usePolling(() => api.dashboard('M5'), 5000, [])
  const performance = usePolling(() => api.performance(), 8000, [])
  const data = board.data
  const overview = data?.overview
  const portfolio = data?.portfolio
  const featured = data?.watchlist?.[0]?.symbol || 'RELIANCE'
  const chart = usePolling(() => api.stock(featured, 'M5'), 8000, [featured])

  return (
    <div className="stack">
      <section className="hero-row">
        <div>
          <h1>Welcome to StockAI</h1>
          <p>Smarter insights. Stronger trades.</p>
        </div>
      </section>

      {board.error ? <p className="error-text">{board.error.message}</p> : null}

      <section className="kpi-grid">
        <article className="card kpi">
          <span>Portfolio value</span>
          <strong>{formatPrice(portfolio?.equity)}</strong>
        </article>
        <article className="card kpi">
          <span>Total P&L</span>
          <strong className={Number(portfolio?.totalPnl) >= 0 ? 'buy' : 'sell'}>{formatPrice(portfolio?.totalPnl)}</strong>
        </article>
        <article className="card kpi">
          <span>Win rate</span>
          <strong>{formatPct(performance.data?.winRate)}</strong>
        </article>
        <article className="card kpi">
          <span>Advances</span>
          <strong className="buy">{overview?.advances ?? '—'}</strong>
        </article>
      </section>

      <div className="split">
        <section className="card">
          <div className="card-head">
            <div>
              <h2>Market Overview</h2>
              <p>{featured} candles from stored ticks.</p>
            </div>
            <Link to="/market">View all</Link>
          </div>
          <CandleChart candles={chart.data?.candles || []} />
        </section>
        <section className="card">
          <div className="card-head">
            <h2>Top gainers</h2>
            <Link to="/market">View all</Link>
          </div>
          <ul className="mover-list">
            {(overview?.gainers || []).map((item) => (
              <li key={item.instrumentKey}>
                <Link to={`/stocks/${item.symbol}`}>
                  <SymbolMark symbol={item.symbol} />
                  <span>{item.symbol}</span>
                </Link>
                <strong className={Number(item.changePct) >= 0 ? 'buy' : 'sell'}>{formatPct(item.changePct)}</strong>
              </li>
            ))}
            {!(overview?.gainers || []).length ? <li className="muted">Waiting for quotes.</li> : null}
          </ul>
          <div className="kpi-grid compact" style={{ marginTop: 16 }}>
            <article>
              <span>Quoted</span>
              <strong>{overview?.quoted ?? '—'} / 50</strong>
            </article>
            <article>
              <span>Declines</span>
              <strong className="sell">{overview?.declines ?? '—'}</strong>
            </article>
            <article>
              <span>Unchanged</span>
              <strong>{overview?.unchanged ?? '—'}</strong>
            </article>
            <article>
              <span>Advance %</span>
              <strong>{formatPct(overview?.advancePct)}</strong>
            </article>
          </div>
        </section>
      </div>

      <div className="split">
        <section className="card">
          <div className="card-head">
            <h2>Watchlist</h2>
            <Link to="/watchlist">Open</Link>
          </div>
          <QuoteTable rows={data?.watchlist} empty="Watchlist is empty." />
        </section>
        <section className="card">
          <div className="card-head">
            <h2>AI Trading Signals</h2>
            <Link to="/signals">View all</Link>
          </div>
          <ul className="signal-list">
            {(data?.signals || []).map((card) => (
              <li key={card.quote?.instrumentKey}>
                <div>
                  <strong className={actionClass(card.signal?.action)}>
                    {card.signal?.action} · {card.quote?.symbol}
                  </strong>
                  <p>{card.signal?.reason}</p>
                </div>
                <Link to={`/stocks/${card.quote?.symbol}`}>View</Link>
              </li>
            ))}
            {!(data?.signals || []).length ? <li className="muted">No signals yet.</li> : null}
          </ul>
        </section>
      </div>
    </div>
  )
}
