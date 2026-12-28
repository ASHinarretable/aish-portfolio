// Movement, driving, traffic and missions. Pure state, so it can be tested in Node.
import { along, district, EW, groundY, HALF_ROAD, LOOPS, MISSIONS, NS, PARKED, PLACES, resolve } from './plan.js'

const { sin, cos, abs, min, max, hypot, PI } = Math
export const turnTo = (a, b) => ((((b - a) % (PI * 2)) + PI * 3) % (PI * 2)) - PI
const ease = (rate, dt) => 1 - Math.exp(-rate * dt)
const TRAFFIC_COLOURS = ['#f4f1e8', '#ffb52e', '#2fb7a8', '#e8503a', '#7a86b8', '#1f2745', '#ff8fb3']

export function newCity() {
  return {
    time: 0, events: [], place: null, prompt: null, area: 'Ocean Drive',
    her: { x: -90.6, z: 24, y: 0.15, vy: 0, h: PI - 0.62, speed: 0, stride: 0, car: null },
    cars: PARKED.map((c) => ({ ...c, y: 0, vx: 0, vz: 0, speed: 0, steer: 0 })),
    traffic: Array.from({ length: 15 }, (_, i) => ({ loop: LOOPS[i % 4], s: i * 71 + 30, v: 0, stop: 0, colour: TRAFFIC_COLOURS[i % 7], ...along(LOOPS[i % 4], i * 71 + 30) })),
    mission: null,
  }
}

function walk(s, dt, input) {
  const p = s.her
  const push = min(1, hypot(input.x, input.y))
  if (push > 0.1) {
    const a = input.yaw - Math.atan2(input.x, input.y)
    p.h += turnTo(p.h, a) * ease(12, dt)
  }
  const goal = push < 0.1 ? 0 : (push < 0.6 ? 1.6 : input.run ? 5.6 : 3.5)
  p.speed += (goal - p.speed) * ease(10, dt)
  p.x += sin(p.h) * p.speed * dt
  p.z += cos(p.h) * p.speed * dt
  p.stride += p.speed * dt
  resolve(p, 0.4)
  for (const c of [...s.cars, ...s.traffic]) {
    const d = hypot(p.x - c.x, p.z - c.z)
    if (d < 1.9) { p.x += ((p.x - c.x) / (d || 1)) * (1.9 - d); p.z += ((p.z - c.z) / (d || 1)) * (1.9 - d) }
  }
  const floor = groundY(p.x, p.z)
  if (input.jump && p.y <= floor + 0.02) p.vy = 5.2
  p.vy -= 15 * dt
  p.y = max(floor, p.y + p.vy * dt)
  if (p.y === floor) p.vy = 0
}

function drive(s, dt, input, c) {
  const f = [sin(c.h), cos(c.h)]
  let fwd = c.vx * f[0] + c.vz * f[1]
  let side = c.vx * f[1] - c.vz * f[0]
  const gas = input.y
  if (gas > 0.05) fwd += gas * (fwd < 0 ? 26 : 13 * (1 - max(0, fwd) / 33)) * dt
  else if (gas < -0.05) fwd += gas * (fwd > 0 ? 28 : 9 * (1 - min(1, -fwd / 9))) * dt
  else fwd -= fwd * 0.7 * dt
  if (input.brake) fwd -= fwd * 1.5 * dt
  c.steer += (input.x - c.steer) * ease(9, dt)
  const grip = input.brake ? 1.6 : 7
  const bite = max(-1, min(1, fwd / 7))
  c.h -= c.steer * bite * (input.brake ? 2.7 : 2.1) / (1 + abs(fwd) / 34) * dt
  side *= Math.exp(-grip * dt)
  const g = [sin(c.h), cos(c.h)]
  // Keep the old direction for a moment, which is what makes it slide.
  c.vx = f[0] * fwd + f[1] * side
  c.vz = f[1] * fwd - f[0] * side
  const nf = c.vx * g[0] + c.vz * g[1]
  const ns = c.vx * g[1] - c.vz * g[0]
  c.vx = g[0] * nf + g[1] * ns
  c.vz = g[1] * nf - g[0] * ns
  c.x += c.vx * dt
  c.z += c.vz * dt

  let hit = 0
  for (const o of [1.4, -1.4]) {
    const p = { x: c.x + g[0] * o, z: c.z + g[1] * o }
    const [x0, z0] = [p.x, p.z]
    hit = max(hit, resolve(p, 1.05))
    c.x += p.x - x0
    c.z += p.z - z0
    if (hit) c.h += ((p.x - x0) * g[1] - (p.z - z0) * g[0]) * o * 0.25
  }
  for (const o of [...s.cars, ...s.traffic]) {
    if (o === c) continue
    const d = hypot(c.x - o.x, c.z - o.z)
    if (d < 3 && d > 0) {
      const k = 3 - d
      const [nx, nz] = [(c.x - o.x) / d, (c.z - o.z) / d]
      const give = o.loop ? 0 : 0.7 // parked cars get shoved, traffic holds its lane
      c.x += nx * k * (1 - give)
      c.z += nz * k * (1 - give)
      if (give) {
        o.x -= nx * k * give
        o.z -= nz * k * give
        o.h += (nx * cos(o.h) - nz * sin(o.h)) * k * 0.15
        resolve(o, 1.2)
      }
      hit = max(hit, k)
      o.stop = 1.2
    }
  }
  if (hit > 0.02) {
    const sp = hypot(c.vx, c.vz)
    if (sp > 7) s.events.push({ type: 'crash', power: min(1, sp / 25) })
    const keep = sp > 7 ? 0.45 : 0.96
    c.vx *= keep
    c.vz *= keep
  }
  c.speed = c.vx * g[0] + c.vz * g[1]
  c.slide = abs(ns)
  c.y += (groundY(c.x, c.z) - c.y) * ease(12, dt)
  Object.assign(s.her, { x: c.x, z: c.z, y: c.y, h: c.h, speed: 0 })
}

function traffic(s, dt) {
  const northSouthGreen = Math.floor(s.time / 7) % 2 === 0
  const ahead = [...s.traffic, ...s.cars, ...(s.her.car ? [] : [s.her])]
  for (const c of s.traffic) {
    const f = [sin(c.h), cos(c.h)]
    let goal = 9.5
    const vertical = abs(f[1]) > 0.98
    const straight = vertical || abs(f[0]) > 0.98
    if (straight && vertical !== northSouthGreen) {
      const [pos, dir, lines] = vertical ? [c.z, Math.sign(f[1]), EW] : [c.x, Math.sign(f[0]), NS]
      if (lines.some((l) => { const d = (l - pos) * dir - HALF_ROAD; return d > 2.5 && d < 9 })) goal = 0
    }
    for (const o of ahead) {
      if (o === c) continue
      const [dx, dz] = [o.x - c.x, o.z - c.z]
      const front = dx * f[0] + dz * f[1]
      const beside = abs(dx * f[1] - dz * f[0])
      if (front > 0 && front < 9 && beside < 1.7 && (!o.loop || cos(o.h - c.h) > 0.3)) goal = 0
    }
    c.stop = max(0, c.stop - dt)
    if (c.stop > 0) goal = 0
    c.v += (goal - c.v) * ease(goal < c.v ? 6 : 1.4, dt)
    c.s += c.v * dt
    const at = along(c.loop, c.s)
    c.x = at.x
    c.z = at.z
    c.h += turnTo(c.h, at.h) * ease(9, dt)
  }
}

export function startMission(s, i) {
  s.mission = { i, def: MISSIONS[i], step: -1, left: [], got: 0, clock: 0, done: false, late: false }
  nextStep(s)
}
function nextStep(s) {
  const m = s.mission
  m.step++
  const st = m.def.steps[m.step]
  if (!st) {
    m.done = true
    m.late = m.def.seconds ? m.clock > m.def.seconds : false
    s.events.push({ type: 'passed' })
    return
  }
  m.left = st.type === 'collect' ? st.items.map((x) => ({ ...x })) : st.type === 'go' ? [{ x: st.x, z: st.z, go: true, tag: st.tag }] : [Object.assign(s.cars[0], { car: true, tag: 'Your car' })]
  s.events.push({ type: 'step' })
}
// How far through the mission: every stop counts as one.
export function progress(m) {
  const size = (st) => (st.type === 'collect' ? st.items.length : 1)
  const all = m.def.steps.reduce((n, st) => n + size(st), 0)
  const before = m.def.steps.slice(0, m.step).reduce((n, st) => n + size(st), 0)
  const st = m.def.steps[m.step]
  return { all, done: before + (st?.type === 'collect' ? st.items.length - m.left.length : 0), say: m.left[0]?.say ?? st?.say ?? '' }
}
export const missionClock = (m) => {
  const [a, b] = m.def.clock
  const t = Math.floor(a + (b - a) * (m.clock / (m.def.seconds ?? 180))) % 1440
  return `${((Math.floor(t / 60) + 11) % 12) + 1}:${String(t % 60).padStart(2, '0')} ${t >= 720 ? 'PM' : 'AM'}`
}

function missionTick(s, dt) {
  const m = s.mission
  if (!m || m.done) return
  m.clock += dt
  const st = m.def.steps[m.step]
  if (st.type === 'car') { if (s.her.car) nextStep(s); return }
  const reach = s.her.car ? 6.5 : 3.5
  // One stop at a time, in order, so there is always a single place to go.
  if (hypot(m.left[0].x - s.her.x, m.left[0].z - s.her.z) > reach) return
  const q = m.left.shift()
  if (!q.go) { m.got++; if (m.left.length) s.events.push({ type: 'next' }); s.events.push({ type: 'got', line: q.line, x: q.x, z: q.z }) }
  if (!m.left.length) nextStep(s)
}

// input: x (right), y (forward), yaw (camera), run, jump, brake, use (pressed)
export function step(s, dt, input) {
  s.events.length = 0
  s.time += dt
  const p = s.her
  if (p.car) drive(s, dt, input, p.car)
  else walk(s, dt, input)
  for (const c of s.cars) if (c !== p.car && (c.vx || c.vz)) { c.vx *= 1 - min(1, 3 * dt); c.vz *= 1 - min(1, 3 * dt) }
  traffic(s, dt)

  s.place = PLACES.find((q) => hypot(q.x - p.x, q.z - p.z) < (p.car ? 9 : 3.6)) ?? null
  const near = p.car ? null : s.cars.reduce((b, c) => { const d = hypot(c.x - p.x, c.z - p.z); return d < 3.8 && (!b || d < b.d) ? { c, d } : b }, null)
  s.prompt = p.car ? (s.place && abs(p.car.speed) < 6 ? 'place' : abs(p.car.speed) < 6 ? 'leave' : null) : s.place ? 'place' : near ? 'car' : null
  if (input.use) {
    if (s.prompt === 'place') s.events.push({ type: 'enter', place: s.place })
    else if (s.prompt === 'car') { p.car = near.c; s.events.push({ type: 'car' }) }
    else if (p.car) getOut(s)
  }
  if (input.leave && p.car) getOut(s)
  const area = district(p.x, p.z)
  if (area !== s.area) { s.area = area; s.events.push({ type: 'area' }) }
  missionTick(s, dt)
}
function getOut(s) {
  const { her: p } = s
  const c = p.car
  if (abs(c.speed) > 8) return
  c.vx = c.vz = c.speed = 0
  p.car = null
  // Out of whichever door has room.
  for (const d of [2.3, -2.3]) {
    const q = { x: c.x + cos(c.h) * d, z: c.z - sin(c.h) * d }
    if (resolve(q, 0.4) < 0.2 || d < 0) { p.x = q.x; p.z = q.z; break }
  }
  s.events.push({ type: 'out' })
}
export function travel(s, place) {
  const p = s.her
  p.car = null
  p.x = place.x
  p.z = place.z
  p.y = groundY(p.x, p.z)
  p.speed = 0
}
