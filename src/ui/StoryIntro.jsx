import { useCallback, useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { projects } from '../data/content.js'
import { assetUrl } from '../utils/assetUrl.js'
import { ACTS } from '../avatar/acts.js'
import { BELT, CENTRE, FEET, drawAvatar, loadAvatar } from '../avatar/rig.js'
import '../styles/story.css'

const shot = (id) => assetUrl(projects.find((p) => p.id === id).screenshots[0])

// The opening cutscene. Each beat is one framed shot: a colour world, big
// lettering behind her, what she is doing, and the line she says.
const BEATS = [
  { look: 'night', act: 'code', word: '2:07 AM', line: 'Give me a second. The tests are almost green.' },
  { look: 'sunset', act: 'wave', word: 'AISHWARYA', slam: true, line: 'Okay, hi! I’m Aishwarya. I’m an AI engineer.' },
  { look: 'day', act: 'talk', word: 'THE DAY JOB', line: 'At Synechron I build AI for capital markets, and I lead the testing, security and releases that keep it running.', panels: ['portfolio_me2.jpg'].map(assetUrl) },
  { look: 'neon', act: 'present', word: 'AFTER HOURS', line: 'After work I build my own things. Right now that’s Vane, an assistant you can talk to.', panels: ['vane', 'payguard', 'vajra', 'jobfit'].map(shot) },
  { look: 'festival', act: 'dhol', word: 'DHOL', line: 'And when I’m not coding, I’m loud. I played dhol in a Dhol Tasha group.' },
  { look: 'finale', act: 'walk', full: true, word: '', line: '' },
]
const FLOOR = { code: 534, dhol: 640 }

export default function StoryIntro({ onDone }) {
  const root = useRef(null)
  const canvasRef = useRef(null)
  const beatRef = useRef(0)
  const anim = useRef({ up: 0, x: 0, scale: 1, typing: false })
  const [beat, setBeat] = useState(0)
  const [typed, setTyped] = useState('')
  const b = BEATS[beat]
  const last = beat === BEATS.length - 1

  const next = useCallback(() => {
    if (beatRef.current < BEATS.length - 1) setBeat(++beatRef.current)
  }, [])

  // Draw her every frame; GSAP only moves the numbers in `anim`.
  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')
    let raf = 0
    let alive = true
    const fit = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = canvas.clientWidth * dpr
      canvas.height = canvas.clientHeight * dpr
    }
    const draw = (now) => {
      const shotNow = BEATS[beatRef.current]
      const { width: w, height: h } = canvas
      const a = anim.current
      const { pose, behind, front } = ACTS[shotNow.act](now / 1000)
      const narrow = w < h
      // Waist-up in the story shots; small and head to toe on the title card.
      const tall = shotNow.full ? h * (narrow ? 0.3 : 0.4) : h * (narrow ? 0.36 : 0.56)
      const k = (shotNow.full ? tall / FEET : tall / (BELT + 40)) * a.scale
      const floor = shotNow.full ? FEET : FLOOR[shotNow.act] ?? BELT + 40
      const bar = Math.max(canvas.clientHeight * 0.21, 150) * (h / canvas.clientHeight) // matches .story-line
      const ground = shotNow.full ? h * 0.94 : h - bar + 4
      ctx.setTransform(1, 0, 0, 1, 0, 0)
      ctx.clearRect(0, 0, w, h)
      ctx.setTransform(k, 0, 0, k, w / 2 + a.x * w - CENTRE * k, ground - floor * k + (1 - a.up) * tall * 1.15)
      behind?.(ctx)
      drawAvatar(ctx, { ...pose, talk: a.typing ? ACTS.talk(now / 1000).pose.talk : 0 })
      front?.(ctx)
      raf = requestAnimationFrame(draw)
    }
    fit()
    window.addEventListener('resize', fit)
    loadAvatar().then(() => alive && (raf = requestAnimationFrame(draw))).catch(onDone)
    return () => {
      alive = false
      cancelAnimationFrame(raf)
      window.removeEventListener('resize', fit)
    }
  }, [onDone])

  // Stage each beat: backdrop, lettering, her entrance, then the line.
  useEffect(() => {
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const a = anim.current
    const { line, slam, full } = BEATS[beat]
    const type = { n: 0 }
    setTyped('')
    const ctx = gsap.context(() => {
      const tl = gsap.timeline()
      if (still) {
        Object.assign(a, { up: 1, x: 0, scale: 1 })
        setTyped(line)
        return
      }
      tl.set(a, { up: 0, scale: slam ? 1.35 : 1, x: full ? -0.62 : 0 })
      tl.fromTo('.story-flash', { opacity: slam ? 1 : 0.55 }, { opacity: 0, duration: 0.45, ease: 'power2.out' }, 0)
      tl.fromTo('.story-rays', { rotation: -8, scale: 1.15 }, { rotation: 4, scale: 1, duration: 9, ease: 'none' }, 0)
      tl.fromTo('.story-word span', { yPercent: 115 }, { yPercent: 0, duration: 0.7, stagger: 0.025, ease: 'power4.out' }, 0.08)
      tl.fromTo('.story-panel', { yPercent: (i) => (i % 2 ? 130 : -130) }, { yPercent: 0, duration: 0.8, stagger: 0.08, ease: 'power3.out' }, 0.1)
      if (full) {
        tl.set(a, { up: 1 }, 0)
        tl.to(a, { x: 0, duration: 3.4, ease: 'power1.out' }, 0)
        tl.fromTo('.story-title > *', { y: 50, opacity: 0 }, { y: 0, opacity: 1, duration: 0.7, stagger: 0.14, ease: 'power3.out' }, 0.35)
        return
      }
      tl.to(a, { up: 1, duration: slam ? 0.55 : 0.75, ease: 'back.out(1.6)' }, slam ? 0.12 : 0.2)
      if (slam) {
        tl.to(a, { scale: 1, duration: 0.35, ease: 'power4.in' }, 0.5)
        tl.fromTo('.story-stage', { x: -14 }, { x: 0, duration: 0.5, ease: 'elastic.out(1.4, 0.2)' }, 0.84)
      }
      tl.to(type, {
        n: line.length, duration: line.length * 0.034, ease: 'none',
        onStart: () => { a.typing = true },
        onUpdate: () => setTyped(line.slice(0, Math.round(type.n))),
        onComplete: () => { a.typing = false },
      }, slam ? 1 : 0.8)
      tl.call(next, null, '+=2.2')
    }, root)
    return () => {
      a.typing = false
      ctx.revert()
    }
  }, [beat, next])

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') onDone()
      else if (e.key === ' ' || e.key === 'ArrowRight') { e.preventDefault(); next() }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [next, onDone])

  return (
    <div className={`story story-${b.look}`} ref={root} onClick={next}>
      <div className="story-stage">
        <div className="story-rays" aria-hidden="true" />
        {b.panels && (
          <div className={`story-panels n${b.panels.length}`} aria-hidden="true" key={`p${beat}`}>
            {b.panels.map((src) => <div className="story-panel" key={src}><img src={src} alt="" /></div>)}
          </div>
        )}
        <div className="story-word" key={beat} aria-hidden="true" style={{ '--n': Math.max(b.word.length, 7) }}>
          {[...b.word].map((c, i) => <i key={i}><span>{c === ' ' ? '\u00a0' : c}</span></i>)}
        </div>
        {last && (
          <div className="story-title">
            <h1>After Hours</h1>
            <p>The Aishwarya Pawar story</p>
            <div className="story-buttons">
              <button autoFocus onClick={(e) => { e.stopPropagation(); onDone() }}>Start</button>
              <button className="ghost" onClick={(e) => { e.stopPropagation(); beatRef.current = 0; setBeat(0) }}>Watch again</button>
            </div>
          </div>
        )}
        <canvas ref={canvasRef} className="story-canvas" />
      </div>
      <div className="story-flash" aria-hidden="true" />
      {!last && (
        <div className="story-line">
          <p aria-hidden="true">{typed}</p>
          <p className="visually-hidden" aria-live="polite">{b.line}</p>
        </div>
      )}
      {!last && <button className="story-skip" onClick={(e) => { e.stopPropagation(); onDone() }}>Skip intro</button>}
    </div>
  )
}
