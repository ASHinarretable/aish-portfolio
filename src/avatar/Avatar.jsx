import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { ACTS } from './acts.js'
import { BELT, CENTRE, drawAvatar, loadAvatar } from './rig.js'

const VIEW_W = 860 // drawing units across the stage, wide enough for the props
const VIEW_H = 720 // drawing units above the edge she stands behind

// Waist-up avatar who pops up from behind the bottom edge of her box while it
// is on screen. `size` is the height in px of the box; she fills ~60% of it.
export default function Avatar({ act, label, className = '', floor = BELT + 8, delay = 0 }) {
  const ref = useRef(null)
  const actRef = useRef(act)
  actRef.current = act

  useEffect(() => {
    const canvas = ref.current
    const ctx = canvas.getContext('2d')
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const state = { up: still ? 1 : 0 }
    let raf = 0
    let alive = true
    const t0 = performance.now()

    function size() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = Math.round(canvas.clientWidth * dpr)
      canvas.height = Math.round(canvas.clientHeight * dpr)
    }
    function paint() {
      const k = canvas.height / VIEW_H
      const t = still ? 0.6 : (performance.now() - t0) / 1000
      const { pose, behind, front } = ACTS[actRef.current](t)
      ctx.setTransform(1, 0, 0, 1, 0, 0)
      ctx.clearRect(0, 0, canvas.width, canvas.height)
      ctx.setTransform(k, 0, 0, k, canvas.width / 2 - CENTRE * k, canvas.height - floor * k + (1 - state.up) * 620 * k)
      behind?.(ctx)
      drawAvatar(ctx, pose)
      front?.(ctx)
    }
    // 30 fps is plenty for pixel art and leaves the frame budget to scrolling.
    let odd = false
    function loop() {
      odd = !odd
      if (odd) paint()
      raf = requestAnimationFrame(loop)
    }

    size()
    const ro = new ResizeObserver(() => { size(); paint() })
    ro.observe(canvas)
    let io
    loadAvatar().then(() => {
      if (!alive) return
      if (still) return paint()
      io = new IntersectionObserver(([e]) => {
        cancelAnimationFrame(raf)
        gsap.killTweensOf(state)
        if (e.isIntersecting) {
          loop()
          gsap.to(state, { up: 1, duration: 0.9, ease: 'back.out(1.5)', delay })
        } else {
          state.up = 0
        }
      }, { threshold: 0.25 })
      io.observe(canvas)
    }).catch(() => {}) // the page reads fine without her

    return () => {
      alive = false
      cancelAnimationFrame(raf)
      gsap.killTweensOf(state)
      ro.disconnect()
      io?.disconnect()
    }
  }, [delay, floor])

  return <canvas ref={ref} className={`avatar ${className}`.trim()} style={{ aspectRatio: `${VIEW_W} / ${VIEW_H}` }} role="img" aria-label={label} />
}
