// The city as data: streets, buildings, places and missions. No drawing here.
// 1 unit = 1 metre. x grows east, z grows south, the sea and the sunset are west.
// A heading h points along (sin h, cos h).
export const NS = [-80, 0, 80, 160] // streets running north-south, by x
export const EW = [-160, -80, 0, 80, 160] // streets running east-west, by z
export const HALF_ROAD = 7
export const BLOCK = 33 // half a block, kerb to centre
export const COLS = [-40, 40, 120, 200]
export const ROWS = [-200, -120, -40, 40, 120, 200]
export const PARK = { x: 40, z: -120 }
export const PIER = { x0: -228, half: 5.5 }
export const LIGHTHOUSE = { x: -240, z: 0 }
export const WHEEL = { x: -112, z: 62, r: 16 }
export const STAGE = { x: -115, z: -45 }
const LIMIT = { x0: -126, x1: 173, z0: -173, z1: 173 }

export const rand = (n) => { const v = Math.sin(n * 127.1 + 11.7) * 43758.5453; return v - Math.floor(v) }
const pick = (list, n) => list[Math.floor(rand(n) * list.length)]

// `x, z` is where you stand to go in. zone/item match ZoneModal.
export const PLACES = [
  { id: 'about', zone: 'about', name: 'Home', hint: 'About me', x: -71, z: 40, colour: '#ff5fa2', sign: 'HOME', height: 15 },
  { id: 'experience', zone: 'experience', name: 'The office', hint: 'Where I’ve worked', x: 89, z: -40, colour: '#57c7ff', sign: 'SYNECHRON', height: 88 },
  { id: 'vane', zone: 'projects', item: 'vane', name: 'Vane studio', hint: 'What I’m building now', x: 9, z: -40, colour: '#b18cff', sign: 'VANE', height: 24 },
  { id: 'projects', zone: 'projects', name: 'The arcade', hint: 'All my projects', x: 9, z: 40, colour: '#ffd23f', sign: 'ARCADE', height: 12 },
  { id: 'skills', zone: 'skills', name: 'Skills gym', hint: 'Skills and certificates', x: 89, z: 120, colour: '#4dffb0', sign: 'SKILLS GYM', height: 13 },
  { id: 'beyond', zone: 'beyond', name: 'Beach stage', hint: 'Life beyond code', x: -103, z: -45, colour: '#ff8a3d', sign: 'DHOL TASHA', height: 0 },
  { id: 'contact', zone: 'contact', name: 'The lighthouse', hint: 'Say hello', x: -222, z: 0, colour: '#fff1b8', sign: 'SAY HELLO', height: 0 },
]
export const placeById = Object.fromEntries(PLACES.map((p) => [p.id, p]))

const DECO = ['#f6a5b8', '#8fd6cf', '#f8d79a', '#f3efe4', '#a9c4f2', '#f4b08a']
const TOWN = ['#c98f7e', '#b9a5c9', '#d7b48f', '#8fa9b8', '#c4b6a6']
const GLASS = ['#7f93c4', '#6a86a8', '#9a86bd', '#5f7f94']

export const BUILDINGS = []
COLS.forEach((cx, c) => ROWS.forEach((cz, r) => {
  if (cx === PARK.x && cz === PARK.z) return
  for (const side of [-1, 1]) for (const row of [-1, 0, 1]) {
    const n = c * 100 + r * 10 + row * 3 + side
    const place = side < 0 && row === 0 && PLACES.find((p) => p.height && Math.abs(p.z - cz) < 1 && Math.abs(p.x - (cx - 31)) < 1)
    const strip = c === 0
    const kind = strip ? 'deco' : c === 1 ? 'town' : 'glass'
    const base = strip ? 11 + rand(n) * 11 : c === 1 ? 13 + rand(n) * 20 : 34 + rand(n) * 62
    BUILDINGS.push({
      x: cx + side * 15, z: cz + row * 20, w: 27, d: 18,
      h: Math.round((place ? place.height : base) / 3.4) * 3.4,
      kind, tint: pick(strip ? DECO : c === 1 ? TOWN : GLASS, n + 0.5), place: place || null, seed: n, west: side < 0,
    })
  }
}))

export const PALMS = []
for (let z = -170; z <= 170; z += 14) {
  if (Math.abs(z) > 9 && Math.abs(z - STAGE.z) > 12) PALMS.push({ x: -90 + rand(z) * 1.2, z: z + rand(z + 1) * 3 })
  if (Math.abs(z) > 14 && Math.abs(z - WHEEL.z) > 18 && Math.abs(z - STAGE.z) > 13 && rand(z * 3) > 0.35) PALMS.push({ x: -100 - rand(z + 5) * 18, z: z + 5 })
}
for (const cx of COLS.slice(0, 3)) for (const cz of ROWS) for (const [dx, dz] of [[-31.6, -28], [-31.6, 28], [31.6, -12], [31.6, 14]]) {
  if (cx < 0 || rand(cx + cz + dx) > 0.45) PALMS.push({ x: cx + dx, z: cz + dz })
}
for (let i = 0; i < 26; i++) PALMS.push({ x: PARK.x - 25 + rand(i) * 50, z: PARK.z - 25 + rand(i + 40) * 50 })

export const LAMPS = []
for (const cx of COLS.slice(0, 3)) for (const cz of ROWS.slice(0, 6)) for (const dz of [-20, 20]) for (const s of [-1, 1]) LAMPS.push({ x: cx + s * 32.2, z: cz + dz, face: s })
for (let z = -165; z <= 165; z += 30) if (Math.abs(z - STAGE.z) > 12) LAMPS.push({ x: -88, z, face: 1 })
for (let x = -215; x < -120; x += 24) LAMPS.push({ x, z: 5, face: 1, small: true })

export const PARKED = [
  { x: -85.9, z: 30, h: Math.PI, open: true, colour: '#ff3f7f', hers: true },
  { x: -74.1, z: 100, h: 0, open: false, colour: '#f4f1e8' }, { x: -74.1, z: -30, h: 0, open: false, colour: '#2fb7a8' },
  { x: 5.9, z: -52, h: 0, open: true, colour: '#7d5cff' }, { x: 5.9, z: 55, h: 0, open: false, colour: '#ffb52e' },
  { x: 85.9, z: -55, h: 0, open: false, colour: '#22335f' }, { x: 85.9, z: 105, h: 0, open: true, colour: '#29c17e' },
  { x: 40, z: -85.9, h: Math.PI / 2, open: false, colour: '#e8503a' }, { x: -105, z: -20, h: 0.7, open: true, colour: '#fff1b8' },
]

// Solid things. Boxes: centre and half sizes. Posts: centre and radius.
const BOXES = [
  ...BUILDINGS.map((b) => ({ x: b.x, z: b.z, w: b.w / 2, d: b.d / 2, h: b.h })),
  { x: STAGE.x - 1, z: STAGE.z, w: 5, d: 8, h: 1.2 },
  { x: WHEEL.x, z: WHEEL.z, w: 3.4, d: 7, h: 4 },
]
const POSTS = [...PALMS.map((p) => ({ ...p, r: 0.35 })), ...LAMPS.map((p) => ({ x: p.x, z: p.z, r: 0.2 }))]

export function groundY(x, z) {
  if (x < -122) return Math.abs(z) < PIER.half + 0.6 ? 0.15 : 0
  if (x < -87) return x > -94 ? 0.15 : 0
  const inBlock = (v, list) => list.some((c) => Math.abs(v - c) < BLOCK)
  return inBlock(x, COLS) && inBlock(z, ROWS) ? 0.15 : 0
}

// Push a circle out of anything solid. Returns how far it was pushed.
export function resolve(p, r) {
  const x = p.x
  const z = p.z
  for (const b of BOXES) {
    const dx = p.x - b.x
    const dz = p.z - b.z
    const ox = b.w + r - Math.abs(dx)
    const oz = b.d + r - Math.abs(dz)
    if (ox <= 0 || oz <= 0) continue
    if (ox < oz) p.x += Math.sign(dx || 1) * ox
    else p.z += Math.sign(dz || 1) * oz
  }
  for (const b of POSTS) {
    const dx = p.x - b.x
    const dz = p.z - b.z
    const d = Math.hypot(dx, dz)
    if (d < b.r + r) { const k = (b.r + r - d) / (d || 1); p.x += dx * k; p.z += dz * k }
  }
  const pier = Math.abs(p.z) < PIER.half + 0.5 && p.x < LIMIT.x0 + 2
  if (pier) { p.x = Math.max(p.x, PIER.x0 + r); p.z = Math.min(PIER.half - r, Math.max(-PIER.half + r, p.z)) } else p.x = Math.max(p.x, LIMIT.x0 + r)
  p.x = Math.min(p.x, LIMIT.x1 - r)
  p.z = Math.min(LIMIT.z1 - r, Math.max(LIMIT.z0 + r, p.z))
  return Math.hypot(p.x - x, p.z - z)
}
export const insideBuilding = (x, y, z) => BOXES.some((b) => y < b.h + 0.6 && Math.abs(x - b.x) < b.w + 0.7 && Math.abs(z - b.z) < b.d + 0.7)

export function district(x, z) {
  if (x < -122) return 'The Pier'
  if (x < -94) return 'Sunset Beach'
  if (x < -40) return 'Ocean Drive'
  if (Math.abs(x - PARK.x) < 36 && Math.abs(z - PARK.z) < 36) return 'Palm Park'
  return x < 60 ? 'Midtown' : 'Downtown'
}

// ---- Traffic: rounded loops around the streets, keeping left as in India.
function loop(x0, x1, z0, z1, inner) {
  const o = inner ? 3.5 : -3.5
  const [a, b, c, d] = [x0 + o, x1 - o, z0 + o, z1 - o]
  const r = inner ? 5 : 9
  const pts = []
  const corner = (cx, cz, from) => { for (let i = 0; i <= 8; i++) { const t = from - (i / 8) * (Math.PI / 2); pts.push([cx + Math.cos(t) * r, cz - Math.sin(t) * r]) } }
  // Down the west side, along the south, up the east, back along the north.
  corner(a + r, c + r, Math.PI); corner(b - r, c + r, Math.PI / 2); corner(b - r, d - r, 0); corner(a + r, d - r, -Math.PI / 2)
  if (inner) pts.reverse()
  pts.push(pts[0])
  const at = [0]
  for (let i = 1; i < pts.length; i++) at.push(at[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]))
  return { pts, at, length: at.at(-1) }
}
export const LOOPS = [loop(-80, 160, -160, 160, true), loop(-80, 0, -80, 80, false), loop(0, 160, -160, 0, true), loop(0, 80, 0, 160, false)]
export function along(l, s) {
  const d = ((s % l.length) + l.length) % l.length
  let i = 1
  while (l.at[i] < d) i++
  const t = (d - l.at[i - 1]) / (l.at[i] - l.at[i - 1] || 1)
  const [p, q] = [l.pts[i - 1], l.pts[i]]
  return { x: p[0] + (q[0] - p[0]) * t, z: p[1] + (q[1] - p[1]) * t, h: Math.atan2(q[0] - p[0], q[1] - p[1]) }
}

// ---- Route line: shortest way along the streets.
function nearestStreet(p) {
  let best = null
  const consider = (x, z, line, on) => { const d = Math.hypot(p.x - x, p.z - z); if (!best || d < best.d) best = { x, z, line, on, d } }
  const clamp = (v, a) => Math.min(a.at(-1), Math.max(a[0], v))
  NS.forEach((x) => consider(x, clamp(p.z, EW), x, 'ns'))
  EW.forEach((z) => consider(clamp(p.x, NS), z, z, 'ew'))
  return best
}
export function route(from, to) {
  const a = nearestStreet(from)
  const b = nearestStreet(to)
  // Already off the streets on the target's side: head straight there.
  if (Math.hypot(from.x - to.x, from.z - to.z) <= a.d + b.d + 6) return [{ x: from.x, z: from.z }, { x: to.x, z: to.z }]
  const ends = [{ x: from.x, z: from.z }, a]
  if (!(a.on === b.on && a.line === b.line)) {
    const corners = (p) => (p.on === 'ns' ? EW.map((z) => ({ x: p.line, z })) : NS.map((x) => ({ x, z: p.line })))
    const len = (p, q) => Math.abs(p.x - q.x) + Math.abs(p.z - q.z)
    let best = null
    for (const p of corners(a)) for (const q of corners(b)) {
      const cost = len(a, p) + len(p, q) + len(q, b)
      if (!best || cost < best.cost) best = { cost, p, q }
    }
    ends.push(best.p)
    if (best.p.x !== best.q.x && best.p.z !== best.q.z) ends.push({ x: best.q.x, z: best.p.z })
    ends.push(best.q)
  }
  return [...ends, b, { x: to.x, z: to.z }]
}

// ---- Missions. Steps: car (get in yours), collect (stops, in order), go.
// `say` is the one instruction on screen; *stars* pick out the key words.
export const MISSIONS = [
  {
    id: 'release', name: 'The 7 PM release', night: 0.12, clock: [18 * 60 + 38, 19 * 60], seconds: 130,
    call: 'Your software goes live at 7 PM. Before that you need three things from around town: the test results, the security scan and the release notes. Collect them, then get to the office in time.',
    steps: [
      { type: 'car', say: 'Get in *your car*' },
      { type: 'collect', items: [
        { x: -80, z: -120, tag: 'Test results', say: 'Pick up the *test results*', line: 'Got them. Every test passed.' }, { x: 0, z: -120, tag: 'Security scan', say: 'Pick up the *security scan*', line: 'All clear. No leaked passwords.' }, { x: 80, z: -120, tag: 'Release notes', say: 'Pick up the *release notes*', line: 'That’s everything. To the office!' }] },
      { type: 'go', say: 'Get to *the office* before 7 PM', tag: 'The office', x: 83, z: -40 },
    ],
    truth: 'This is my real job. At Synechron I lead the DevSecOps, testing and release docs.', place: 'experience', see: 'See my work history',
  },
  {
    id: 'vane', name: 'Thoughts at 2 AM', night: 1, clock: [26 * 60 + 7, 26 * 60 + 59],
    call: 'It’s 2 AM and your head is full. Drive around and catch the four thoughts keeping you up, then take them to Vane, the assistant you’re building. It works out what matters.',
    steps: [
      { type: 'car', say: 'Get in *your car*' },
      { type: 'collect', items: [
        { x: 40, z: 0, tag: 'One more reel', say: 'Catch the first *thought*', line: '“One more reel.” Not urgent, not important. Let it go.' }, { x: 0, z: 35, tag: 'Pay the rent', say: 'Catch the next *thought*', line: '“Pay the rent.” Urgent and important. Do it now.' },
        { x: 40, z: 80, tag: 'Reply to that email', say: 'Catch the next *thought*', line: '“Reply to that email.” Urgent, not that important.' }, { x: 80, z: 45, tag: 'Plan the week', say: 'Catch the last *thought*', line: '“Plan the week.” Important, but it can wait.' }] },
      { type: 'go', say: 'Take them to *the Vane studio*', tag: 'Vane studio', x: 3, z: -40 },
    ],
    truth: 'That’s what Vane does. You talk, and it sorts your day by what’s urgent and what’s important.', place: 'vane', see: 'See Vane',
  },
  {
    id: 'dhol', name: 'Wake the city', night: 0.8, clock: [20 * 60, 20 * 60 + 40], party: true,
    call: 'You’re playing dhol on the beach tonight, but the other three drummers aren’t there yet. Find them, then get yourself to the stage.',
    steps: [
      { type: 'car', say: 'Get in *your car*' },
      { type: 'collect', people: true, items: [
        { x: 3, z: -20, tag: 'Drummer', say: 'Find the first *drummer*', line: 'One down. Meet us at the beach!' }, { x: 3, z: 70, tag: 'Drummer', say: 'Find the second *drummer*', line: 'That’s two. Bring the big drum.' }, { x: -77, z: 110, tag: 'Drummer', say: 'Find the last *drummer*', line: 'Everyone’s in. Let’s get loud.' }] },
      { type: 'go', say: 'Get to *the beach stage*', tag: 'Your show', x: -101, z: -45 },
    ],
    truth: 'I really did play dhol, in a Dhol Tasha group. It’s rhythm, community and a lot of noise.', place: 'beyond', see: 'See life beyond code',
  },
]
