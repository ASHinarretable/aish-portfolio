import { useEffect, useRef } from 'react'

// The dot-and-lagging-ring cursor from the original static site: a small
// dot tracks the mouse exactly, a larger ring eases toward it (lerp 0.12),
// and both grow when hovering an interactive element. Ported 1:1 from the
// pre-Vite index.html rather than reinvented. Classic Mode only — Game
// Mode keeps the OS cursor since Phaser has its own input affordances.
export default function CustomCursor() {
  const dotRef = useRef(null)
  const ringRef = useRef(null)

  useEffect(() => {
    if (window.matchMedia('(pointer: coarse)').matches) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    const dot = dotRef.current
    const ring = ringRef.current
    let mx = 0, my = 0, rx = 0, ry = 0, raf

    function onMove(e) {
      mx = e.clientX
      my = e.clientY
      dot.style.left = mx + 'px'
      dot.style.top = my + 'px'
    }

    function animRing() {
      rx += (mx - rx) * 0.12
      ry += (my - ry) * 0.12
      ring.style.left = rx + 'px'
      ring.style.top = ry + 'px'
      raf = requestAnimationFrame(animRing)
    }

    function onEnter() {
      dot.classList.add('cursor-hover')
      ring.classList.add('cursor-hover')
    }
    function onLeave() {
      dot.classList.remove('cursor-hover')
      ring.classList.remove('cursor-hover')
    }

    document.addEventListener('mousemove', onMove)
    raf = requestAnimationFrame(animRing)

    const targets = [...document.querySelectorAll('a, button, .project-card, .cert-card, .beyond-card')]
    targets.forEach((el) => {
      el.addEventListener('mouseenter', onEnter)
      el.addEventListener('mouseleave', onLeave)
    })

    return () => {
      document.removeEventListener('mousemove', onMove)
      cancelAnimationFrame(raf)
      targets.forEach((el) => {
        el.removeEventListener('mouseenter', onEnter)
        el.removeEventListener('mouseleave', onLeave)
      })
    }
  }, [])

  return (
    <>
      <div ref={dotRef} className="custom-cursor-dot" aria-hidden="true" />
      <div ref={ringRef} className="custom-cursor-ring" aria-hidden="true" />
    </>
  )
}
