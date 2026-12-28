import { useEffect, useRef, useState } from 'react'

const SAMPLE = 130 // particle grid resolution — high enough that the at-rest state reads as a real photo, not a mosaic
const SCATTER_RADIUS = 90

// A circular photo that dissolves into drifting, glowing dust particles on
// hover and reassembles on mouse-leave. Built as a plain Canvas particle
// system rather than pulling in a particle-system library — this is a
// one-off effect on a single image, not general-purpose particle physics,
// so a library would add bundle weight for no real benefit (same call made
// against Vanta/Three.js earlier: reach for a dependency only when the
// effect genuinely needs one).
//
// The canvas is drawn larger than the visible photo (padded by
// SCATTER_RADIUS on every side) so dust can drift past the circle's edge;
// the outer wrapper stays exactly `size` for layout purposes, and the
// oversized canvas is absolutely positioned/centered within it.
export default function StardustPhoto({ src, alt, size = 220 }) {
  const canvasRef = useRef(null)
  const particlesRef = useRef(null)
  const hoveredRef = useRef(false)
  const rafRef = useRef(null)
  const [ready, setReady] = useState(false)
  const [failed, setFailed] = useState(false)
  const canvasSize = size + SCATTER_RADIUS * 2

  useEffect(() => {
    const img = new Image()
    img.crossOrigin = 'anonymous'
    img.src = src
    img.onerror = () => setFailed(true)
    img.onload = () => {
      const off = document.createElement('canvas')
      off.width = SAMPLE
      off.height = SAMPLE
      const octx = off.getContext('2d')
      octx.drawImage(img, 0, 0, SAMPLE, SAMPLE)
      const { data } = octx.getImageData(0, 0, SAMPLE, SAMPLE)

      const particles = []
      const cx = SAMPLE / 2
      const cy = SAMPLE / 2
      const r = SAMPLE / 2
      for (let y = 0; y < SAMPLE; y++) {
        for (let x = 0; x < SAMPLE; x++) {
          const i = (y * SAMPLE + x) * 4
          const alpha = data[i + 3]
          if (alpha < 20) continue
          // Mask to a circle so the dust reads as a round portrait, same
          // as the circular crop used elsewhere on the site.
          if ((x - cx) ** 2 + (y - cy) ** 2 > r * r) continue
          const homeX = SCATTER_RADIUS + (x / SAMPLE) * size
          const homeY = SCATTER_RADIUS + (y / SAMPLE) * size
          particles.push({
            homeX,
            homeY,
            x: homeX,
            y: homeY,
            color: `rgba(${data[i]}, ${data[i + 1]}, ${data[i + 2]}, ${alpha / 255})`,
            angle: Math.random() * Math.PI * 2,
            dist: 0.4 + Math.random() * 1,
            phase: Math.random() * Math.PI * 2,
          })
        }
      }
      particlesRef.current = particles
      setReady(true)
    }
  }, [src, size])

  useEffect(() => {
    if (!ready) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    const canvas = canvasRef.current
    const dpr = window.devicePixelRatio || 1
    canvas.width = canvasSize * dpr
    canvas.height = canvasSize * dpr
    const ctx = canvas.getContext('2d')
    ctx.scale(dpr, dpr)

    const dotSize = size / SAMPLE

    function tick() {
      const particles = particlesRef.current
      ctx.clearRect(0, 0, canvasSize, canvasSize)
      const hovered = hoveredRef.current
      const t = performance.now() / 1000

      for (const p of particles) {
        let targetX = p.homeX
        let targetY = p.homeY
        if (hovered) {
          const wobble = Math.sin(t * 1.4 + p.phase) * 8
          targetX = p.homeX + Math.cos(p.angle) * SCATTER_RADIUS * p.dist + wobble
          targetY = p.homeY + Math.sin(p.angle) * SCATTER_RADIUS * p.dist + wobble
        }
        p.x += (targetX - p.x) * 0.08
        p.y += (targetY - p.y) * 0.08

        const scattered = Math.hypot(p.x - p.homeX, p.y - p.homeY) / SCATTER_RADIUS
        ctx.globalAlpha = Math.max(0.15, 1 - scattered * 0.6)
        ctx.fillStyle = p.color
        ctx.shadowColor = p.color
        ctx.shadowBlur = hovered ? 4 : 0
        ctx.fillRect(p.x, p.y, dotSize, dotSize)
      }
      ctx.globalAlpha = 1
      rafRef.current = requestAnimationFrame(tick)
    }

    rafRef.current = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(rafRef.current)
  }, [ready, size, canvasSize])

  return (
    <div
      className="stardust-photo"
      style={{ width: size, height: size }}
      onPointerEnter={() => { hoveredRef.current = true }}
      onPointerLeave={() => { hoveredRef.current = false }}
    >
      <canvas
        ref={canvasRef}
        className="stardust-photo-canvas"
        style={{ width: canvasSize, height: canvasSize, left: -SCATTER_RADIUS, top: -SCATTER_RADIUS }}
        aria-hidden="true"
      />
      {failed ? (
        <div className="stardust-photo-placeholder">
          <span aria-hidden="true">🖼️</span>
          <span>Add {src.split('/').pop()} to public/assets/</span>
        </div>
      ) : (
        !ready && <img src={src} alt={alt} className="stardust-photo-fallback" />
      )}
      <span className="visually-hidden">{alt}</span>
    </div>
  )
}
