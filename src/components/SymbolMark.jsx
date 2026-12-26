const TONES = ['#2563eb', '#0f766e', '#7c3aed', '#c2410c', '#be123c', '#0369a1']

export default function SymbolMark({ symbol }) {
  const letter = (symbol || '?').slice(0, 1)
  const tone = TONES[(symbol || '').length % TONES.length]
  return (
    <span className="symbol-mark" style={{ background: tone }}>
      {letter}
    </span>
  )
}
