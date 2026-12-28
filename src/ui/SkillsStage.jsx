import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { skills } from '../data/content.js'
import { useGameStore } from '../state/useGameStore.js'
import '../styles/skills.css'

const flatTags = skills.groups.flatMap((g, k) => g.tags.map((tag) => ({ tag, k })))
const starts = skills.groups.map((_, k) => flatTags.findIndex((t) => t.k === k))

// Rows of capsules under each group's name, scaled until everything fits.
function sortedLayout(sizes, W, H, narrow) {
  const pad = narrow ? 18 : 40
  const top = narrow ? 76 : 100
  const side = narrow ? 0 : Math.min(250, W * 0.22)
  for (let s = 1; ; s -= 0.04) {
    const gap = 9 * s
    const spots = []
    const heads = []
    let y = top
    skills.groups.forEach((_, k) => {
      const h = sizes[0].h * s
      heads.push({ x: pad, y: narrow ? y : y + h / 2 - 13 })
      if (narrow) y += 26
      let x = pad + side
      sizes.forEach((z, i) => {
        if (flatTags[i].k !== k) return
        const w = z.w * s
        if (x + w > W - pad && x > pad + side) { x = pad + side; y += h + gap }
        spots[i] = { x: x + w / 2, y: y + h / 2 }
        x += w + gap
      })
      y += h + (narrow ? 14 : 26 * s)
    })
    const spare = H - y - (narrow ? 4 : 14)
    if (spare >= 0 || s < 0.4) {
      const lift = narrow ? 0 : Math.max(0, spare / 2)
      for (const o of [...spots, ...heads]) o.y += lift
      return { spots, heads, scale: s }
    }
  }
}

export default function SkillsStage() {
  const viewCert = useGameStore((s) => s.viewCert)
  const [calm] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  const [sorted, setSorted] = useState(calm)
  const pitRef = useRef(null)
  const pills = useRef([])
  const heads = useRef([])
  const now = useRef([]) // where each capsule is: {x, y, r, s}
  const sizes = useRef([])
  const pile = useRef(null)
  const mode = useRef(calm)
  const seen = useRef(false)

  function paint(i) {
    const { x, y, r, s } = now.current[i]
    const z = sizes.current[i]
    // A capsule looks the same both ways up, so its label turns to stay readable.
    const tilt = Math.abs(Math.atan2(Math.sin(r), Math.cos(r)))
    if (tilt > 1.75) pills.current[i].classList.add('flip')
    else if (tilt < 1.4) pills.current[i].classList.remove('flip')
    pills.current[i].style.transform = `translate3d(${(x - z.w / 2).toFixed(2)}px, ${(y - z.h / 2).toFixed(2)}px, 0) rotate(${r.toFixed(4)}rad) scale(${s.toFixed(4)})`
  }

  // Capsule size follows the space: the settled pile fills just under half of it.
  function measure() {
    const pit = pitRef.current
    const [W, H] = [pit.clientWidth, pit.clientHeight]
    pit.style.setProperty('--u', '20px')
    const area = pills.current.reduce((a, el) => a + el.offsetWidth * el.offsetHeight, 0)
    const u = Math.max(12.5, Math.min(27, 20 * Math.sqrt((0.44 * W * H) / area)))
    pit.style.setProperty('--u', `${u}px`)
    sizes.current = pills.current.map((el) => ({ w: el.offsetWidth, h: el.offsetHeight }))
    return { W, H }
  }

  function toOrder(instant) {
    const pit = pitRef.current
    pile.current?.release()
    pile.current?.stop()
    const { spots, heads: titles, scale } = sortedLayout(sizes.current, pit.clientWidth, pit.clientHeight, pit.clientWidth < 700)
    titles.forEach((t, k) => gsap.set(heads.current[k], { x: t.x, y: t.y }))
    spots.forEach((to, i) => {
      const at = now.current[i]
      gsap.killTweensOf(at)
      if (instant) { Object.assign(at, to, { r: 0, s: scale }); return paint(i) }
      const turn = at.r - Math.round(at.r / (Math.PI * 2)) * Math.PI * 2
      at.r = turn
      gsap.to(at, { ...to, r: 0, s: scale, duration: 1.05, delay: i * 0.011, ease: 'expo.inOut', onUpdate: () => paint(i) })
    })
  }

  function toPile() {
    const p = pile.current
    if (!p) return
    now.current.forEach((at, i) => {
      gsap.killTweensOf(at)
      p.place(i, at.x, at.y, at.r)
      gsap.to(at, { s: 1, duration: 0.45, ease: 'power3.out' })
    })
    p.kick()
    p.start()
  }

  useLayoutEffect(() => {
    now.current = flatTags.map(() => ({ x: 0, y: -400, r: 0, s: 1 }))
    const pit = pitRef.current
    let dead = false
    let lib = null
    let width = 0

    function build() {
      const { W, H } = measure()
      width = W
      pile.current?.dispose()
      pile.current = null
      if (mode.current) toOrder(true)
      if (!lib) return now.current.forEach((_, i) => paint(i))
      pile.current = lib.createPile({ items: sizes.current, width: W, height: H, draw: (i, x, y, r) => { const at = now.current[i]; at.x = x; at.y = y; at.r = r; paint(i) } })
      if (seen.current && !mode.current) { pile.current.drop(); pile.current.start() }
    }
    build()
    document.fonts.ready.then(() => !dead && build())

    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting || seen.current) return
      seen.current = true
      if (pile.current && !mode.current) { pile.current.drop(); pile.current.start() }
    }, { threshold: 0.35 })
    const soon = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return
      soon.disconnect()
      import('./skillsPhysics.js').then((m) => { if (!dead) { lib = m; build() } }).catch(() => { if (!dead) setSorted(true) })
    }, { rootMargin: '900px 0px' })
    if (!calm) { io.observe(pit); soon.observe(pit) }
    const ro = new ResizeObserver(() => { if (Math.abs(pit.clientWidth - width) > 2) build() })
    ro.observe(pit)
    const states = now.current
    return () => {
      dead = true
      io.disconnect(); soon.disconnect(); ro.disconnect()
      states.forEach((s) => gsap.killTweensOf(s))
      pile.current?.dispose()
      pile.current = null
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    if (mode.current === sorted) return
    mode.current = sorted
    if (sorted) toOrder(false)
    else toPile()
  }, [sorted])

  function onDown(e) {
    const i = pills.current.indexOf(e.target.closest('.pill'))
    if (i < 0 || mode.current || !pile.current || e.button) return
    const r = pitRef.current.getBoundingClientRect()
    const el = pills.current[i]
    el.setPointerCapture(e.pointerId)
    el.classList.add('held')
    pile.current.grab(i, e.clientX - r.left, e.clientY - r.top)
    const move = (ev) => pile.current?.move(ev.clientX - r.left, ev.clientY - r.top)
    const up = () => {
      el.classList.remove('held')
      pile.current?.release()
      el.removeEventListener('pointermove', move)
      for (const t of ['pointerup', 'pointercancel', 'lostpointercapture']) el.removeEventListener(t, up)
    }
    el.addEventListener('pointermove', move)
    for (const t of ['pointerup', 'pointercancel', 'lostpointercapture']) el.addEventListener(t, up)
  }

  return (
    <>
      <div className={`pit${sorted ? ' sorted' : ''}`} ref={pitRef} onPointerDown={onDown}>
        {!calm && (
          <div className="pit-switch" role="group" aria-label="Arrange skills">
            <button aria-pressed={!sorted} onClick={() => setSorted(false)}>Loose</button>
            <button aria-pressed={sorted} onClick={() => setSorted(true)}>Sorted</button>
          </div>
        )}
        {skills.groups.map((g, k) => (
          <div key={g.title}>
            <h3 className="pit-title" ref={(el) => { heads.current[k] = el }}>{g.title}</h3>
            <ul>
              {g.tags.map((t, j) => <li key={t} className={`pill tone-${k}`} ref={(el) => { pills.current[starts[k] + j] = el }}><span>{t}</span></li>)}
            </ul>
          </div>
        ))}
      </div>

      <h3 className="certs-title">Certifications</h3>
      <ul className="certs">
        {[...skills.certs].map((c) => (
          <li key={c.id}>
            <a href={c.url} target="_blank" rel="noreferrer" onClick={() => viewCert(c.id)}>
              <span className="certs-org">{c.org}</span>
              <span className="certs-name">{c.name}</span>
              <span className="certs-go">View badge <i aria-hidden="true">↗</i></span>
            </a>
          </li>
        ))}
      </ul>
    </>
  )
}
