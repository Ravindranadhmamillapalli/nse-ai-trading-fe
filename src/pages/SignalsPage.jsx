import { useState } from 'react'
import { Link } from 'react-router-dom'
import SymbolMark from '../components/SymbolMark.jsx'
import { api } from '../api.js'
import { actionClass, formatNumber, formatPrice } from '../format.js'
import { usePolling } from '../hooks/usePolling.js'

const FILTERS = ['', 'BUY', 'SELL', 'HOLD']

export default function SignalsPage() {
  const [action, setAction] = useState('')
  const board = usePolling(() => api.signalBoard('M5', action || undefined), 8000, [action])

  return (
    <section className="card">
      <div className="card-head">
        <div>
          <h1>AI Trading Signals</h1>
          <p>BUY, SELL, or HOLD from the signal engine.</p>
        </div>
        <div className="tabs">
          {FILTERS.map((item) => (
            <button key={item || 'all'} type="button" className={item === action ? 'active' : ''} onClick={() => setAction(item)}>
              {item || 'All'}
            </button>
          ))}
        </div>
      </div>
      {board.error ? <p className="error-text">{board.error.message}</p> : null}
      <ul className="signal-list detailed">
        {(board.data || []).map((card) => (
          <li key={card.quote?.instrumentKey}>
            <div className="signal-main">
              <SymbolMark symbol={card.quote?.symbol} />
              <div>
                <strong className={actionClass(card.signal?.action)}>
                  {card.signal?.action} · {card.quote?.symbol}
                </strong>
                <p>
                  Confidence {formatNumber(card.signal?.strength)} · Entry {formatPrice(card.levels?.entry)} · Target{' '}
                  {formatPrice(card.levels?.target1)}
                </p>
                <p>{card.signal?.reason}</p>
              </div>
            </div>
            <Link to={`/stocks/${card.quote?.symbol}`}>View</Link>
          </li>
        ))}
        {!board.loading && !(board.data || []).length ? <li className="muted">No signals for this filter.</li> : null}
      </ul>
    </section>
  )
}
