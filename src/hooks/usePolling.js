import { useEffect, useRef, useState } from 'react'

export function usePolling(loader, intervalMs = 5000, deps = []) {
  const [data, setData] = useState(null)
  const [error, setError] = useState(null)
  const [loading, setLoading] = useState(true)
  const loaderRef = useRef(loader)
  loaderRef.current = loader

  useEffect(() => {
    let cancelled = false

    async function run(isFirst) {
      if (isFirst) setLoading(true)
      try {
        const result = await loaderRef.current()
        if (!cancelled) {
          setData(result)
          setError(null)
        }
      } catch (err) {
        if (!cancelled) setError(err)
      } finally {
        if (!cancelled && isFirst) setLoading(false)
      }
    }

    run(true)
    const id = intervalMs > 0 ? setInterval(() => run(false), intervalMs) : null
    return () => {
      cancelled = true
      if (id) clearInterval(id)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps)

  return { data, error, loading, setData }
}
