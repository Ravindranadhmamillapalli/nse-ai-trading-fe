import { Link } from 'react-router-dom'
import { formatPct, formatPrice } from '../format.js'
import SymbolMark from './SymbolMark.jsx'

export default function QuoteTable({ rows, empty = 'No rows yet.' }) {
  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>
            <th>Symbol</th>
            <th>Name</th>
            <th>Sector</th>
            <th className="num">Price</th>
            <th className="num">Change</th>
            <th className="num">Volume</th>
          </tr>
        </thead>
        <tbody>
          {(rows || []).map((row) => (
            <tr key={row.instrumentKey || row.symbol}>
              <td>
                <Link className="symbol-cell" to={`/stocks/${row.symbol}`}>
                  <SymbolMark symbol={row.symbol} />
                  {row.symbol}
                </Link>
              </td>
              <td>{row.name}</td>
              <td className="muted">{row.sector || '—'}</td>
              <td className="num">{formatPrice(row.lastPrice)}</td>
              <td className={`num ${row.changePct == null ? 'muted' : Number(row.changePct) >= 0 ? 'buy' : 'sell'}`}>
                {formatPct(row.changePct)}
              </td>
              <td className="num">{row.volume ?? '—'}</td>
            </tr>
          ))}
          {!(rows || []).length ? (
            <tr>
              <td colSpan="6" className="muted">
                {empty}
              </td>
            </tr>
          ) : null}
        </tbody>
      </table>
    </div>
  )
}
