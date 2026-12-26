import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import CandleChart from '../components/CandleChart.jsx'
import SymbolMark from '../components/SymbolMark.jsx'
import { api } from '../api.js'
import { actionClass, formatNumber, formatPct, formatPrice, formatTime } from '../format.js'
import { usePolling } from '../hooks/usePolling.js'

const TIMEFRAMES = ['M1', 'M5', 'M10', 'M15']

export default function StockPage() {
  const { symbol } = useParams()
  const [timeframe, setTimeframe] = useState('M5')
  const [side, setSide] = useState('BUY')
  const [quantity, setQuantity] = useState('1')
  const [busy, setBusy] = useState(false)
  const [order, setOrder] = useState(null)
  const [orderError, setOrderError] = useState(null)

  const page = usePolling(() => api.stock(symbol, timeframe), 4000, [symbol, timeframe])
  const technical = usePolling(() => api.technical(symbol, timeframe), 8000, [symbol, timeframe])
  const prediction = usePolling(() => api.prediction(symbol, timeframe), 8000, [symbol, timeframe])
  const profile = usePolling(() => api.profile(symbol), 0, [symbol])

  const quote = page.data?.quote
  const signal = prediction.data?.signal || page.data?.signal
  const levels = prediction.data?.levels || page.data?.levels
  const indicators = technical.data?.indicators || page.data?.indicators
  const lastCandle = page.data?.candles?.[page.data.candles.length - 1]

  async function place(event) {
    event.preventDefault()
    setBusy(true)
    setOrderError(null)
    try {
      const result = await api.placeOrder({ symbol, side, quantity: Number(quantity) })
      setOrder(result)
    } catch (err) {
      setOrderError(err)
    } finally {
      setBusy(false)
    }
  }

  if (page.loading) return <p className="muted">Loading stock…</p>
  if (page.error) {
    return (
      <section className="card">
        <h1>{symbol}</h1>
        <p className="error-text">{page.error.message}</p>
        <Link to="/watchlist">Back to watchlist</Link>
      </section>
    )
  }

  return (
    <div className="stack">
      <section className="card stock-hero">
        <div className="stock-title">
          <Link to="/watchlist" className="back-link">
            Watchlist
          </Link>
          <div className="symbol-cell">
            <SymbolMark symbol={symbol} />
            <div>
              <h1>
                {symbol} <span>{profile.data?.name || quote?.name}</span>
              </h1>
              <p className="muted">
                {profile.data?.sector || quote?.sector} · {profile.data?.exchange || quote?.exchange || 'NSE'}
              </p>
            </div>
          </div>
        </div>
        <div className="price-block">
          <strong>{formatPrice(quote?.lastPrice)}</strong>
          <span className={quote?.changePct == null ? 'muted' : Number(quote.changePct) >= 0 ? 'buy' : 'sell'}>
            {formatPct(quote?.changePct)}
          </span>
          <span className="muted">{formatTime(quote?.asOf)}</span>
        </div>
      </section>

      <section className="card">
        <div className="card-head">
          <div>
            <h2>Advanced Chart</h2>
            <p>Candles and trade levels from the stock workspace API.</p>
          </div>
          <div className="segmented">
            {TIMEFRAMES.map((value) => (
              <button key={value} type="button" className={value === timeframe ? 'active' : ''} onClick={() => setTimeframe(value)}>
                {value.replace('M', '')}m
              </button>
            ))}
          </div>
        </div>
        <CandleChart candles={page.data?.candles || []} />
        {lastCandle ? (
          <div className="ohlc">
            <span>O {formatPrice(lastCandle.open)}</span>
            <span>H {formatPrice(lastCandle.high)}</span>
            <span>L {formatPrice(lastCandle.low)}</span>
            <span>C {formatPrice(lastCandle.close)}</span>
            <span>Vol {formatNumber(lastCandle.volume, 0)}</span>
          </div>
        ) : null}
      </section>

      <div className="split">
        <section className="card">
          <h2>Technical Analysis</h2>
          <dl className="details">
            <div>
              <dt>RSI</dt>
              <dd>{formatNumber(indicators?.rsi)}</dd>
            </div>
            <div>
              <dt>MACD</dt>
              <dd>{formatNumber(indicators?.macd)}</dd>
            </div>
            <div>
              <dt>MACD signal</dt>
              <dd>{formatNumber(indicators?.macdSignal)}</dd>
            </div>
            <div>
              <dt>EMA</dt>
              <dd>{formatPrice(indicators?.ema)}</dd>
            </div>
            <div>
              <dt>VWAP</dt>
              <dd>{formatPrice(indicators?.vwap)}</dd>
            </div>
            <div>
              <dt>Trend</dt>
              <dd>{indicators?.trend || '—'}</dd>
            </div>
          </dl>
        </section>
        <section className="card">
          <h2>AI Prediction / Signal Details</h2>
          {signal ? (
            <>
              <div className={`signal-badge ${actionClass(signal.action)}`}>
                {symbol} · {signal.action}
              </div>
              <dl className="details">
                <div>
                  <dt>Confidence</dt>
                  <dd>{formatNumber(signal.strength)}</dd>
                </div>
                <div>
                  <dt>Entry</dt>
                  <dd>{formatPrice(levels?.entry)}</dd>
                </div>
                <div>
                  <dt>Stop loss</dt>
                  <dd>{formatPrice(levels?.stopLoss)}</dd>
                </div>
                <div>
                  <dt>Target 1 / 2</dt>
                  <dd>
                    {formatPrice(levels?.target1)} / {formatPrice(levels?.target2)}
                  </dd>
                </div>
                <div>
                  <dt>Analysis</dt>
                  <dd>{signal.reason}</dd>
                </div>
              </dl>
            </>
          ) : (
            <p className="muted">No prediction yet.</p>
          )}
        </section>
      </div>

      <section className="card">
        <div className="card-head">
          <div>
            <h2>Trading Terminal</h2>
            <p>Places a paper market order. BUY/SELL updates holdings and P&L.</p>
          </div>
        </div>
        <form className="screener-form" onSubmit={place}>
          <label>
            Side
            <select value={side} onChange={(event) => setSide(event.target.value)}>
              <option>BUY</option>
              <option>SELL</option>
            </select>
          </label>
          <label>
            Quantity
            <input value={quantity} onChange={(event) => setQuantity(event.target.value)} inputMode="numeric" />
          </label>
          <button type="submit" className="primary" disabled={busy}>
            {busy ? 'Placing…' : 'Place order'}
          </button>
        </form>
        {orderError ? <p className="error-text">{orderError.message}</p> : null}
        {order ? (
          <p>
            {order.status} {order.side} {order.quantity} {order.symbol} @ {formatPrice(order.entryPrice)}
          </p>
        ) : null}
      </section>

      <section className="card">
        <h2>Company Profile</h2>
        <dl className="details">
          <div>
            <dt>Name</dt>
            <dd>{profile.data?.name || '—'}</dd>
          </div>
          <div>
            <dt>Sector</dt>
            <dd>{profile.data?.sector || '—'}</dd>
          </div>
          <div>
            <dt>Exchange</dt>
            <dd>{profile.data?.exchange || '—'}</dd>
          </div>
        </dl>
        <p className="muted">PE and market cap are not in the Upstox LTP feed, so those fields are omitted.</p>
      </section>
    </div>
  )
}
