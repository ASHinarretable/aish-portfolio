import { useEffect, useRef, useState } from 'react'

// Attaches an IntersectionObserver to the returned ref; once the element
// scrolls into view it flips to true and stays true (matches the
// scroll-reveal behavior of the original static site).
export function useReveal(inset = 60) {
  const ref = useRef(null)
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setVisible(true)
            observer.disconnect()
          }
        })
      },
      { rootMargin: `0px 0px -${inset}px 0px` } // a fixed distance, so tall blocks don't stay blank
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [inset])

  return [ref, visible]
}
