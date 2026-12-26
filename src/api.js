const API_BASE = import.meta.env.VITE_API_BASE ?? ''

async function request(path, options = {}) {
  const response = await fetch(`${API_BASE}${path}`, {
    headers: {
      Accept: 'application/json',
      ...(options.body ? { 'Content-Type': 'application/json' } : {}),
      ...options.headers,
    },
    ...options,
  })

  const text = await response.text()
  let data = null
  if (text) {
    try {
      data = JSON.parse(text)
    } catch {
      data = text
    }
  }

  if (!response.ok) {
    const textMessage =
      typeof data === 'string' && data.trim() && !data.trim().startsWith('<') && data.length < 240
        ? data.trim()
        : null
    const message =
      (data && typeof data === 'object' && (data.message || data.error)) ||
      textMessage ||
      `Request failed (${response.status})`
    const error = new Error(message)
    error.status = response.status
    error.body = data
    throw error
  }

  return data
}

function encodeKey(value) {
  return encodeURIComponent(value)
}

function queryString(params = {}) {
  const query = new URLSearchParams()
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== null && value !== '') {
      query.set(key, value)
    }
  }
  const text = query.toString()
  return text ? `?${text}` : ''
}

export const api = {
  status: () => request('/api/market/status'),
  nifty50: () => request('/api/instruments/nifty50'),
  prices: () => request('/api/market/prices'),
  price: (instrumentKey) => request(`/api/market/prices/${encodeKey(instrumentKey)}`),
  candles: (instrumentKey, timeframe = 'M1') =>
    request(`/api/candles/${encodeKey(instrumentKey)}?timeframe=${timeframe}`),
  signal: (instrumentKey, timeframe = 'M5') =>
    request(`/api/signals/${encodeKey(instrumentKey)}?timeframe=${timeframe}`),
  paperTrade: (instrumentKey, timeframe = 'M1') =>
    request(`/api/paper/${encodeKey(instrumentKey)}?timeframe=${timeframe}`, { method: 'POST' }),
  trades: () => request('/api/paper/trades'),
  tick: (payload) =>
    request('/api/market/ticks', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  dashboard: (timeframe = 'M5') => request(`/api/dashboard${queryString({ timeframe })}`),
  overview: (timeframe = 'M5') => request(`/api/market/overview${queryString({ timeframe })}`),
  quotes: (timeframe = 'M5') => request(`/api/market/quotes${queryString({ timeframe })}`),
  screener: (params = {}) =>
    request(
      `/api/market/screener${queryString({
        timeframe: params.timeframe || 'M5',
        q: params.q,
        sector: params.sector,
        action: params.action,
        minChange: params.minChange,
        maxChange: params.maxChange,
      })}`,
    ),
  sectors: (timeframe = 'M5') => request(`/api/market/sectors${queryString({ timeframe })}`),
  watchlist: (timeframe = 'M5') => request(`/api/watchlist${queryString({ timeframe })}`),
  addWatch: (symbol) =>
    request('/api/watchlist', { method: 'POST', body: JSON.stringify({ symbol }) }),
  removeWatch: (symbol) => request(`/api/watchlist/${encodeKey(symbol)}`, { method: 'DELETE' }),
  signalBoard: (timeframe = 'M5', action) =>
    request(`/api/signals${queryString({ timeframe, action })}`),
  stock: (symbol, timeframe = 'M5') =>
    request(`/api/stocks/${encodeKey(symbol)}${queryString({ timeframe })}`),
  technical: (symbol, timeframe = 'M5') =>
    request(`/api/stocks/${encodeKey(symbol)}/technical${queryString({ timeframe })}`),
  prediction: (symbol, timeframe = 'M5') =>
    request(`/api/stocks/${encodeKey(symbol)}/prediction${queryString({ timeframe })}`),
  profile: (symbol) => request(`/api/stocks/${encodeKey(symbol)}/profile`),
  orders: (status) => request(`/api/orders${queryString({ status })}`),
  placeOrder: ({ symbol, side, quantity }) =>
    request('/api/orders', {
      method: 'POST',
      body: JSON.stringify({ symbol, side, quantity }),
    }),
  cancelOrder: (id) => request(`/api/orders/${id}/cancel`, { method: 'POST' }),
  portfolio: () => request('/api/portfolio'),
  pnl: () => request('/api/portfolio/pnl'),
  performance: () => request('/api/portfolio/performance'),
  backtest: (payload) =>
    request('/api/backtests', { method: 'POST', body: JSON.stringify(payload) }),
  reports: () => request('/api/reports'),
  news: () => request('/api/news'),
  settings: () => request('/api/settings'),
  brokerSettings: () => request('/api/settings/broker'),
  about: () => request('/api/about'),
}
