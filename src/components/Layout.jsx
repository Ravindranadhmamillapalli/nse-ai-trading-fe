import { useState } from 'react'
import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { api } from '../api.js'
import { formatClock } from '../format.js'
import { usePolling } from '../hooks/usePolling.js'

const NAV = [
  { to: '/', label: 'Dashboard', end: true },
  { to: '/market', label: 'Market' },
  { to: '/watchlist', label: 'Watchlist' },
  { to: '/screener', label: 'Screener' },
  { to: '/signals', label: 'AI Trading' },
  { to: '/sectors', label: 'Sectors' },
  { to: '/portfolio', label: 'Portfolio' },
  { to: '/trades', label: 'Orders' },
  { to: '/news', label: 'News' },
  { to: '/backtest', label: 'Backtest' },
  { to: '/reports', label: 'Reports' },
  { to: '/settings', label: 'Settings' },
  { to: '/about', label: 'About' },
]

export default function Layout() {
  const navigate = useNavigate()
  const [query, setQuery] = useState('')
  const { data: status, error } = usePolling(() => api.status(), 5000, [])

  function onSearch(event) {
    event.preventDefault()
    const needle = query.trim()
    navigate(needle ? `/screener?q=${encodeURIComponent(needle)}` : '/screener')
  }

  return (
    <div className="shell">
      <aside className="sidebar">
        <div className="brand">
          <span className="brand-mark">SA</span>
          <div>
            <strong>StockAI</strong>
            <p>NSE AI Trading</p>
          </div>
        </div>
        <nav className="nav">
          {NAV.map((item) => (
            <NavLink key={item.to} to={item.to} end={item.end}>
              {item.label}
            </NavLink>
          ))}
        </nav>
        <div className="sidebar-foot">
          <span className={`live-dot ${status?.websocketConnected ? 'on' : ''}`} />
          {status?.websocketConnected ? 'Live market' : 'Feed idle'}
        </div>
      </aside>

      <div className="workspace">
        <header className="topbar">
          <form className="search" onSubmit={onSearch}>
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search stocks..."
              aria-label="Search stocks"
            />
          </form>
          <div className="top-status">
            {error ? (
              <span className="pill bad">Backend offline</span>
            ) : (
              <>
                <span className={`pill ${status?.marketOpen ? 'good' : 'muted'}`}>
                  {status?.marketOpen ? 'Market open' : 'Market closed'}
                </span>
                <span className={`pill ${status?.websocketConnected ? 'good' : 'warn'}`}>
                  Feed {status?.websocketConnected ? 'live' : 'idle'}
                </span>
                <span className="clock">{formatClock(status?.checkedAt)}</span>
              </>
            )}
          </div>
        </header>

        {error ? (
          <div className="banner">
            Cannot reach the trading backend on port 8080. Start <code>nse-ai-trading</code>, then refresh.
            <span>{error.message}</span>
          </div>
        ) : null}

        <main className="content">
          <Outlet context={{ status, statusError: error }} />
        </main>
      </div>
    </div>
  )
}
