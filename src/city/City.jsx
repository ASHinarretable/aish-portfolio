import { useCallback, useEffect, useRef, useState } from 'react'
import { useGameStore } from '../state/useGameStore.js'
import AchievementToast from '../ui/AchievementToast.jsx'
import ZoneModal from '../ui/ZoneModal.jsx'
import { MISSIONS, placeById, PLACES } from './plan.js'
import { loadCast } from './cast.js'
import { missionClock, newCity, progress, startMission, step, travel, turnTo } from './sim.js'
import { createMinimap } from './minimap.js'
import { createSound } from './sound.js'
import { createWorld } from './world.js'
import '../styles/city.css'

const STEP = 1 / 60
const KEYS = { w: 'up', arrowup: 'up', s: 'down', arrowdown: 'down', a: 'left', arrowleft: 'left', d: 'right', arrowright: 'right', shift: 'run' }
const VISITED = 'city-visited'
const readVisited = () => { try { return JSON.parse(localStorage.getItem(VISITED)) ?? [] } catch { return [] } }

// "Get in the *car*." → car in the accent colour.
const Marked = ({ text }) => text.split('*').map((t, i) => (i % 2 ? <b key={i}>{t}</b> : t))

export default function City({ onExit }) {
  const canvasRef = useRef(null)
  const mapRef = useRef(null)
  const clockRef = useRef(null)
  const farRef = useRef(null)
  const loadRef = useRef(null)
  const stickRef = useRef(null)
  const game = useRef(null)
  const touch = useRef({ x: 0, y: 0, brake: false, use: false, jump: false })
  const [phase, setPhase] = useState('loading') // loading → arriving → call | free | mission → show → passed
  const [next, setNext] = useState(0)
  const [goal, setGoal] = useState(null) // { all, done, say }
  const [line, setLine] = useState(null)
  const [area, setArea] = useState('Ocean Drive')
  const [prompt, setPrompt] = useState(null)
  const [driving, setDriving] = useState(false)
  const [mapOpen, setMapOpen] = useState(false)
  const [visited, setVisited] = useState(readVisited)
  const [late, setLate] = useState(false)
  const [failed, setFailed] = useState(false)
  const muted = useGameStore((s) => s.isMuted)
  const toggleMute = useGameStore((s) => s.toggleMute)
  const zone = useGameStore((s) => s.activeZoneId)
  const paused = !!zone || mapOpen
  const pausedRef = useRef(false)
  useEffect(() => { pausedRef.current = paused }, [paused])

  const openPlace = useCallback((p) => {
    useGameStore.getState().enterZone(p.zone, p.item ?? null)
    if (p.item) useGameStore.getState().viewProject(p.item)
    setVisited((v) => {
      if (v.includes(p.id)) return v
      const all = [...v, p.id]
      localStorage.setItem(VISITED, JSON.stringify(all))
      return all
    })
  }, [])

  useEffect(() => {
    const canvas = canvasRef.current
    const lite = window.matchMedia('(pointer: coarse)').matches
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const sim = newCity()
    const keys = {}
    const press = { use: false, jump: false, leave: false }
    const sound = createSound()
    let world
    let drawMap
    let raf = 0
    let alive = true
    let last = 0
    let spare = 0
    let introT = still ? 1 : 0
    let partyT = 0
    let lineT = 0
    let shown = {}
    let slow = { t: 0, n: 0 }
    let drag = null

    const flash = (text, secs = 3.6) => { setLine(text); lineT = secs }
    const onEvent = (e) => {
      if (e.type === 'enter') openPlace(e.place)
      else if (e.type === 'area') setArea(sim.area)
      else if (e.type === 'step') { setGoal(progress(sim.mission)); const st = sim.mission.def.steps[sim.mission.step]; world.showGoals(sim.mission.left, st.people); sound.cue('step') }
      else if (e.type === 'next') setGoal(progress(sim.mission))
      else if (e.type === 'got') { flash(e.line); world.burst(e.x, 1.6, e.z, 26); sound.cue('got') }
      else if (e.type === 'crash') { world.view.shake = Math.max(world.view.shake, e.power); sound.cue('crash', e.power) }
      else if (e.type === 'car' || e.type === 'out') sound.cue(e.type)
      else if (e.type === 'passed') {
        const m = sim.mission
        setGoal(null)
        setLine(null)
        world.showGoals([])
        world.burst(sim.her.x, 2, sim.her.z, 60, 7)
        if (m.def.party) { partyT = 9; if (sim.her.car) sim.her.car.vx = sim.her.car.vz = 0; world.startParty(); setPhase('show') } else finish()
      }
    }
    const finish = () => { setLate(sim.mission.late); setPhase('passed'); sound.cue('passed') }

    function input() {
      const t = touch.current
      const i = {
        x: (keys.right ? 1 : 0) - (keys.left ? 1 : 0) + t.x, y: (keys.up ? 1 : 0) - (keys.down ? 1 : 0) + t.y,
        yaw: world.view.yaw, run: keys.run || Math.hypot(t.x, t.y) > 0.85, brake: !!keys.brake || t.brake,
        jump: press.jump || t.jump, use: press.use || t.use, leave: press.leave,
      }
      press.use = press.jump = press.leave = t.use = t.jump = false
      const busy = game.current.hold || partyT > 0 || introT < 1
      return busy ? { ...i, x: 0, y: 0, brake: true, jump: false, use: false, leave: false } : i
    }

    function follow(dt) {
      const v = world.view
      v.idle += dt
      const car = sim.her.car
      if (car) {
        if (v.idle > 0.9) { const back = car.speed < -2 ? Math.PI : 0; v.yaw += turnTo(v.yaw, car.h + back) * (1 - Math.exp(-(back ? 2 : 4.2) * dt)); v.pitch += (0.17 - v.pitch) * Math.min(1, dt * 2) }
      } else if (sim.her.speed > 1 && v.idle > 1.2) {
        const off = turnTo(v.yaw, sim.her.h)
        if (Math.abs(off) < 2.4) v.yaw += off * Math.min(1, dt * 1.1)
      }
    }

    function frame(now) {
      raf = requestAnimationFrame(frame)
      const dt = Math.min(0.05, (now - last) / 1000 || 0)
      last = now
      const stop = pausedRef.current
      if (!stop) {
        if (introT < 1) {
          introT = Math.min(1, introT + dt / 5.5)
          world.view.intro = 1 - introT
          if (introT === 1) setPhase((p) => (p === 'arriving' ? 'call' : p))
        }
        spare += dt
        while (spare >= STEP) { spare -= STEP; step(sim, STEP, input()); sim.events.slice().forEach(onEvent) }
        follow(dt)
        if (lineT > 0 && (lineT -= dt) <= 0) setLine(null)
        if (partyT > 0 && (partyT -= dt) <= 0) finish()
        // Struggling machine: trade sharpness for smoothness.
        slow.t += dt
        slow.n++
        if (slow.t > 2.5) { if (slow.n / slow.t < 38 && now > 6000) world.ease(); slow = { t: 0, n: 0 } }
        world.render(dt, introT > 0.72 && introT < 1)
        drawMap(sim, world.view.yaw)
        const m = sim.mission
        if (m) clockRef.current.textContent = missionClock(m) // free roam keeps the last time
        clockRef.current.classList.toggle('late', !!m?.def.seconds && m.clock > m.def.seconds)
        const q = m && !m.done && m.left[0]
        if (q && farRef.current) farRef.current.textContent = `${Math.max(0, Math.round(Math.hypot(q.x - sim.her.x, q.z - sim.her.z) / 5) * 5)} m away`
        const p = sim.prompt === 'place' ? `Go into ${sim.place.name.replace('The ', 'the ')}` : sim.prompt === 'car' ? 'Get in the car' : sim.prompt === 'leave' ? 'Get out' : null
        if (p !== shown.p) { shown.p = p; setPrompt(p) }
        if (!!sim.her.car !== shown.car) { shown.car = !!sim.her.car; setDriving(shown.car) }
      }
      sound.frame({ muted: useGameStore.getState().isMuted, paused: stop, driving: !!sim.her.car && partyT <= 0, speed: sim.her.car?.speed ?? 0, party: partyT > 0 })
    }

    const onKey = (e) => {
      const k = e.key.toLowerCase()
      const isDown = e.type === 'keydown'
      if (isDown) sound.wake()
      if (!isDown && KEYS[k]) keys[KEYS[k]] = false
      if (!isDown && k === ' ') keys.brake = false
      if (!isDown || pausedRef.current || e.ctrlKey || e.metaKey) return
      if (KEYS[k]) keys[KEYS[k]] = true
      const onButton = e.target.closest?.('button')
      if (k === ' ' && !onButton) { keys.brake = true; if (!e.repeat) press.jump = true }
      if (k === 'e' && !e.repeat) press.use = true
      if (k === 'f' && !e.repeat) { if (sim.her.car) press.leave = true; else press.use = true }
      if (k === 'm') setMapOpen(true)
      if (k.startsWith('arrow') || (k === ' ' && !onButton)) e.preventDefault()
    }
    const letGo = () => { Object.keys(keys).forEach((k) => { keys[k] = false }) }
    const onDown = (e) => { sound.wake(); drag = { id: e.pointerId, x: e.clientX, y: e.clientY }; canvas.setPointerCapture?.(e.pointerId) }
    const onMove = (e) => {
      if (drag?.id !== e.pointerId) return
      const v = world.view
      v.yaw -= (e.clientX - drag.x) * 0.0055
      v.pitch = Math.max(-0.12, Math.min(0.9, v.pitch + (e.clientY - drag.y) * 0.004))
      v.idle = 0
      drag.x = e.clientX
      drag.y = e.clientY
    }
    const onUp = () => { drag = null }
    const onResize = () => world?.resize()

    const load = loadCast((k) => { if (loadRef.current) loadRef.current.style.transform = `scaleX(${k})` })
    Promise.all([load, document.fonts.load('800 118px Syne').catch(() => {})]).then(([cast]) => {
      if (!alive) return
      world = createWorld(canvas, sim, cast, { lite })
      setPhase('arriving')
      world.view.intro = 1 - introT
      if (introT === 1) setPhase('call')
      drawMap = createMinimap(mapRef.current)
      world.resize()
      game.current = {
        sim, world, hold: false,
        start(i) { world.endParty(); world.setNight(MISSIONS[i].night); startMission(sim, i); sim.events.slice().forEach(onEvent) },
        free() { world.endParty(); sim.mission = null; world.showGoals([]) },
        travel(p) { world.endParty(); travel(sim, p); world.view.yaw = sim.her.h = p.id === 'beyond' || p.id === 'contact' ? -Math.PI / 2 : Math.PI / 2; world.view.idle = 0 },
        sound, input: { keys, press }, skip() { introT = 1; world.view.intro = 0; setPhase('call') },
      }
      if (import.meta.env.DEV) window.__city = game.current
      canvas.addEventListener('pointerdown', onDown)
      canvas.addEventListener('pointermove', onMove)
      canvas.addEventListener('pointerup', onUp)
      canvas.addEventListener('pointercancel', onUp)
      raf = requestAnimationFrame(frame)
    }).catch((err) => { console.error(err); if (alive) setFailed(true) })
    window.addEventListener('keydown', onKey)
    window.addEventListener('keyup', onKey)
    window.addEventListener('blur', letGo)
    window.addEventListener('resize', onResize)
    return () => {
      alive = false
      cancelAnimationFrame(raf)
      window.removeEventListener('keydown', onKey)
      window.removeEventListener('keyup', onKey)
      window.removeEventListener('blur', letGo)
      window.removeEventListener('resize', onResize)
      sound.close()
      world?.dispose()
      game.current = null
    }
  }, [openPlace])

  // Any card on screen holds her still.
  useEffect(() => { if (game.current) game.current.hold = phase === 'passed' }, [phase])
  useEffect(() => { if (phase === 'call') game.current?.sound.cue('call') }, [phase])

  const mission = MISSIONS[next]
  const begin = () => { game.current.start(next); setPhase('mission') }
  const roam = () => { game.current.free(); setGoal(null); setPhase('free') }
  const onward = () => { if (next + 1 < MISSIONS.length) { setNext(next + 1); game.current.free(); setPhase('call') } else { setNext(0); roam() } }
  const go = (p) => { game.current.travel(p); setMapOpen(false) }

  const stick = {
    onPointerDown: (e) => { game.current?.sound.wake(); e.currentTarget.setPointerCapture(e.pointerId); stick.onPointerMove(e) },
    onPointerMove: (e) => {
      if (!e.currentTarget.hasPointerCapture(e.pointerId)) return
      const r = e.currentTarget.getBoundingClientRect()
      let x = (e.clientX - r.left - r.width / 2) / (r.width * 0.36)
      let y = (e.clientY - r.top - r.height / 2) / (r.height * 0.36)
      const d = Math.max(1, Math.hypot(x, y))
      x /= d
      y /= d
      touch.current.x = x
      touch.current.y = -y
      stickRef.current.style.transform = `translate(${x * 34}px, ${y * 34}px)`
    },
    onPointerUp: () => { touch.current.x = touch.current.y = 0; stickRef.current.style.transform = '' },
  }
  stick.onPointerCancel = stick.onPointerUp

  if (failed) {
    return (
      <div className="city city-sorry">
        <p>This browser can’t show the 3D city. Everything is still on the main page.</p>
        <button className="city-btn" onClick={onExit}>Back to the page</button>
      </div>
    )
  }

  const playing = phase !== 'arriving' && phase !== 'loading'
  const keys = driving
    ? [['W', 'Go'], ['S', 'Brake'], ['A D', 'Steer'], ['Space', 'Drift'], ['E', 'Get out']]
    : [['W A S D', 'Walk'], ['Shift', 'Run'], ['E', 'Get in, go in'], ['Drag', 'Look around']]
  return (
    <div className={`city${driving ? ' is-driving' : ''}`}>
      <canvas ref={canvasRef} className="city-canvas" aria-label="A 3D city at sunset you can walk and drive around" />
      <div className="city-shade" />

      <div className="city-top">
        <div className="city-menu">
          <button className="city-btn" onClick={() => onExit()}>Exit</button>
          {playing && <button className="city-btn" onClick={() => setMapOpen(true)}>Map</button>}
          <button className="city-btn" onClick={toggleMute} aria-pressed={muted}>{muted ? 'Sound off' : 'Sound on'}</button>
        </div>
        <div className={`city-status${playing ? '' : ' hide'}`}>
          <span className="city-stars" role="img" aria-label={`${visited.length} of ${PLACES.length} places visited`}>
            {PLACES.map((p, i) => <i key={p.id} className={i < visited.length ? 'on' : ''}>★</i>)}
          </span>
          <span className="city-clock" ref={clockRef}>6:38 PM</span>
        </div>
      </div>

      <canvas ref={mapRef} className={`city-minimap${playing && phase !== 'passed' && phase !== 'show' ? '' : ' hide'}`} aria-hidden="true" />
      {playing && <div className="city-area" key={area}>{area}</div>}

      {phase === 'loading' && <div className="city-loading"><p>Loading the city</p><div><i ref={loadRef} /></div></div>}

      {phase === 'mission' && goal && (
        <div className="city-goal" aria-live="polite">
          <span className="city-dots" aria-label={`Step ${goal.done + 1} of ${goal.all}`}>{Array.from({ length: goal.all }, (_, i) => <i key={i} className={i < goal.done ? 'done' : i === goal.done ? 'now' : ''} />)}</span>
          <p key={goal.say + goal.done}><Marked text={goal.say} /></p>
          <small ref={farRef} />
        </div>
      )}

      {phase === 'arriving' && (
        <div className="city-arrive">
          <h2>After Hours</h2>
          <button className="city-btn" onClick={() => game.current?.skip()}>Skip</button>
        </div>
      )}

      <div className="city-say" aria-live="polite">
        {line && <p className="city-line">{line}</p>}
        {phase === 'free' && <p>Drive around, or walk up to any <b>glowing door</b>.</p>}
        {phase === 'show' && <p>Dhol Tasha, <b>live on the beach</b>.</p>}
      </div>
      {prompt && phase !== 'passed' && phase !== 'show' && playing && <div className="city-prompt"><kbd>E</kbd>{prompt}</div>}

      {phase === 'call' && (
        <div className="city-call" role="dialog" aria-label={`Mission: ${mission.name}`}>
          <span>Mission {next + 1} of {MISSIONS.length}</span>
          <h3>{mission.name}</h3>
          {mission === MISSIONS[0] && <p className="city-what">Welcome to my city. Three short missions, each based on something I really do. The glowing doors along the way open my real work.</p>}
          <p>{mission.call}</p>
          <p className="city-how"><i aria-hidden="true">➤</i> Follow the pink arrows on the road. They always lead to your next stop.</p>
          <div>
            <button className="city-btn hot" onClick={begin}>Start mission</button>
            <button className="city-btn" onClick={roam}>Just explore</button>
          </div>
        </div>
      )}
      {phase === 'free' && <button className="city-btn city-again" onClick={() => setPhase('call')}>Missions</button>}

      {phase === 'passed' && (
        <div className="city-passed" role="dialog" aria-label="Mission passed">
          <h2>Mission passed</h2>
          <h3>{mission.name}{late && ' (a little late, but it’s live)'}</h3>
          <p>{mission.truth}</p>
          <div>
            <button className="city-btn hot" onClick={onward}>{next + 1 < MISSIONS.length ? 'Next mission' : 'Explore the city'}</button>
            <button className="city-btn" onClick={() => openPlace(placeById[mission.place])}>{mission.see}</button>
          </div>
        </div>
      )}

      {['mission', 'free'].includes(phase) && (
        <div className="city-touch">
          <div className="city-stick" {...stick}><i ref={stickRef} /></div>
          <div className="city-pads">
            {prompt && <button onPointerDown={() => { touch.current.use = true }}>{prompt.startsWith('Go into') ? 'Go in' : prompt}</button>}
            {driving
              ? <button onPointerDown={() => { touch.current.brake = true }} onPointerUp={() => { touch.current.brake = false }} onPointerLeave={() => { touch.current.brake = false }}>Drift</button>
              : <button onPointerDown={() => { touch.current.jump = true }}>Jump</button>}
          </div>
        </div>
      )}
      {['mission', 'free', 'call'].includes(phase) && <ul className="city-keys">{keys.map(([k, what]) => <li key={k}><kbd>{k}</kbd>{what}</li>)}</ul>}

      {mapOpen && (
        <div className="city-map" role="dialog" aria-label="Places" onClick={() => setMapOpen(false)} onKeyDown={(e) => e.key === 'Escape' && setMapOpen(false)}>
          <div onClick={(e) => e.stopPropagation()}>
            <h3>Where to?</h3>
            <ul>
              {PLACES.map((p) => (
                <li key={p.id}>
                  <button autoFocus={p.id === 'about'} onClick={() => go(p)}>
                    <i style={{ background: p.colour }} />
                    <span><b>{p.name}</b>{p.hint}</span>
                    {visited.includes(p.id) && <em>Visited</em>}
                  </button>
                </li>
              ))}
            </ul>
            <button className="city-btn" onClick={() => setMapOpen(false)}>Back to the city</button>
            <p className="city-credit">Car: “Car Concept” by Eric Chadwick, © Darmstadt Graphics Group, <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noreferrer">CC BY 4.0</a>, modified. People: Microsoft Rocketbox, MIT.</p>
          </div>
        </div>
      )}
      <ZoneModal />
      <AchievementToast />
    </div>
  )
}
