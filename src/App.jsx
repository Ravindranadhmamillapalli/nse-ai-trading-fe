import { Navigate, Route, Routes } from 'react-router-dom'
import Layout from './components/Layout.jsx'
import Dashboard from './pages/Dashboard.jsx'
import MarketPage from './pages/MarketPage.jsx'
import WatchlistPage from './pages/WatchlistPage.jsx'
import ScreenerPage from './pages/ScreenerPage.jsx'
import SignalsPage from './pages/SignalsPage.jsx'
import StockPage from './pages/StockPage.jsx'
import SectorsPage from './pages/SectorsPage.jsx'
import PortfolioPage from './pages/PortfolioPage.jsx'
import TradesPage from './pages/TradesPage.jsx'
import NewsPage from './pages/NewsPage.jsx'
import BacktestPage from './pages/BacktestPage.jsx'
import ReportsPage from './pages/ReportsPage.jsx'
import SettingsPage from './pages/SettingsPage.jsx'
import AboutPage from './pages/AboutPage.jsx'

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<Dashboard />} />
        <Route path="/market" element={<MarketPage />} />
        <Route path="/watchlist" element={<WatchlistPage />} />
        <Route path="/screener" element={<ScreenerPage />} />
        <Route path="/signals" element={<SignalsPage />} />
        <Route path="/stocks/:symbol" element={<StockPage />} />
        <Route path="/sectors" element={<SectorsPage />} />
        <Route path="/portfolio" element={<PortfolioPage />} />
        <Route path="/trades" element={<TradesPage />} />
        <Route path="/news" element={<NewsPage />} />
        <Route path="/backtest" element={<BacktestPage />} />
        <Route path="/reports" element={<ReportsPage />} />
        <Route path="/settings" element={<SettingsPage />} />
        <Route path="/ticks" element={<Navigate to="/settings" replace />} />
        <Route path="/about" element={<AboutPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  )
}
