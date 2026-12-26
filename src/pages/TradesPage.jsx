import { useState } from 'react'
import { api } from '../api.js'
import { actionClass, formatPrice, formatTime } from '../format.js'
import { usePolling } from '../hooks/usePolling.js'

const TABS = [
  { id: 'OPEN', label: 'Open Orders' },
  { id: 'FILLED', label: 'Completed' },
  { id: 'ALL', label: 'History' },
]

export default function TradesPage() {
  const [status, setStatus] = useState('ALL')
  const orders = usePolling(() => api.orders(status === 'ALL' ? undefined : status), 5000, [status])
  const [busyId, setBusyId] = useState(null)
  const [error, setError] = useState(null)

  async function cancel(id) {
    setBusyId(id)
    setError(null)
    try {
      await api.cancelOrder(id)
      orders.setData(await api.orders(status === 'ALL' ? undefined : status))
    } catch (err) {
      setError(err)
    } finally {
      setBusyId(null)
    }
  }

  return (
    <section className="card">
      <div className="card-head">
        <div>
          <h1>Orders</h1>
          <p>Paper orders and trade history.</p>
        </div>
      </div>
      <div className="tabs">
        {TABS.map((tab) => (
          <button key={tab.id} type="button" className={tab.id === status ? 'active' : ''} onClick={() => setStatus(tab.id)}>
            {tab.label}
          </button>
        ))}
      </div>
      {orders.error ? <p className="error-text">{orders.error.message}</p> : null}
      {error ? <p className="error-text">{error.message}</p> : null}
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Time</th>
              <th>Symbol</th>
              <th>Side</th>
              <th className="num">Qty</th>
              <th className="num">Price</th>
              <th className="num">P&L</th>
              <th>Status</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {(orders.data || []).map((order) => (
              <tr key={order.id}>
                <td>{formatTime(order.entryTime)}</td>
                <td>{order.symbol}</td>
                <td className={actionClass(order.side)}>{order.side}</td>
                <td className="num">{order.quantity}</td>
                <td className="num">{formatPrice(order.entryPrice)}</td>
                <td className="num">{formatPrice(order.profitLoss)}</td>
                <td>{order.status}</td>
                <td>
                  {order.status === 'OPEN' ? (
                    <button type="button" className="ghost" disabled={busyId === order.id} onClick={() => cancel(order.id)}>
                      Cancel
                    </button>
                  ) : null}
                </td>
              </tr>
            ))}
            {!orders.loading && !(orders.data || []).length ? (
              <tr>
                <td colSpan="8" className="muted">
                  No orders in this view.
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>
    </section>
  )
}
