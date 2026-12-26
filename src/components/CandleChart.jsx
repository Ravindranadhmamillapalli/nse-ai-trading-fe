import { formatClock, formatPrice } from '../format.js'

export default function CandleChart({ candles }) {
  if (!candles?.length) {
    return <div className="empty-chart">No candles yet. Waiting for ticks.</div>
  }

  const width = 920
  const height = 360
  const pad = { top: 16, right: 56, bottom: 28, left: 12 }
  const volumeHeight = 64
  const plotHeight = height - pad.top - pad.bottom - volumeHeight
  const plotWidth = width - pad.left - pad.right

  const highs = candles.map((c) => Number(c.high))
  const lows = candles.map((c) => Number(c.low))
  const volumes = candles.map((c) => Number(c.volume) || 0)
  const maxPrice = Math.max(...highs)
  const minPrice = Math.min(...lows)
  const priceSpan = Math.max(maxPrice - minPrice, 0.01)
  const maxVolume = Math.max(...volumes, 1)
  const slot = plotWidth / candles.length
  const bodyWidth = Math.max(Math.min(slot * 0.62, 14), 3)

  const yPrice = (price) => pad.top + ((maxPrice - price) / priceSpan) * plotHeight
  const yVolume = (volume) => pad.top + plotHeight + 12 + volumeHeight - (volume / maxVolume) * volumeHeight

  const ticks = 4
  const grid = Array.from({ length: ticks + 1 }, (_, i) => {
    const price = maxPrice - (priceSpan * i) / ticks
    return { price, y: yPrice(price) }
  })

  return (
    <div className="chart-wrap">
      <svg viewBox={`0 0 ${width} ${height}`} role="img" aria-label="Candlestick chart">
        {grid.map((line) => (
          <g key={line.y}>
            <line
              x1={pad.left}
              x2={width - pad.right}
              y1={line.y}
              y2={line.y}
              className="grid-line"
            />
            <text x={width - pad.right + 8} y={line.y + 4} className="axis-label">
              {formatPrice(line.price)}
            </text>
          </g>
        ))}
        {candles.map((candle, index) => {
          const open = Number(candle.open)
          const close = Number(candle.close)
          const high = Number(candle.high)
          const low = Number(candle.low)
          const up = close >= open
          const x = pad.left + slot * index + slot / 2
          const yOpen = yPrice(open)
          const yClose = yPrice(close)
          const bodyTop = Math.min(yOpen, yClose)
          const bodyHeight = Math.max(Math.abs(yClose - yOpen), 1.5)
          return (
            <g key={`${candle.openTime}-${index}`} className={up ? 'candle up' : 'candle down'}>
              <line x1={x} x2={x} y1={yPrice(high)} y2={yPrice(low)} />
              <rect x={x - bodyWidth / 2} y={bodyTop} width={bodyWidth} height={bodyHeight} />
              <rect
                x={x - bodyWidth / 2}
                y={yVolume(Number(candle.volume) || 0)}
                width={bodyWidth}
                height={Math.max(pad.top + plotHeight + 12 + volumeHeight - yVolume(Number(candle.volume) || 0), 1)}
                className="volume"
              />
            </g>
          )
        })}
        <text x={pad.left} y={height - 8} className="axis-label">
          {formatClock(candles[0].openTime)}
        </text>
        <text x={width - pad.right} y={height - 8} textAnchor="end" className="axis-label">
          {formatClock(candles[candles.length - 1].openTime)}
        </text>
      </svg>
    </div>
  )
}
