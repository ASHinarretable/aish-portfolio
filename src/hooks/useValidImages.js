import { useEffect, useState } from 'react'

// Preloads each candidate image path and resolves to only the ones that
// actually exist — lets a project ship with 1, 2, or 3 screenshots out of
// a fixed set of candidate filenames with no broken-image flash while
// the rest are still being added.
export function useValidImages(candidates) {
  const key = candidates.join('|')
  const [valid, setValid] = useState(null) // null while checking

  useEffect(() => {
    let cancelled = false
    Promise.all(
      candidates.map(
        (src) =>
          new Promise((resolve) => {
            const img = new Image()
            img.onload = () => resolve(src)
            img.onerror = () => resolve(null)
            img.src = src
          })
      )
    ).then((results) => {
      if (!cancelled) setValid(results.filter(Boolean))
    })
    return () => {
      cancelled = true
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key])

  return valid
}
