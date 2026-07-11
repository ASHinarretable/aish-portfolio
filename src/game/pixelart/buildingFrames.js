import { makeGrid, rect, px, toRows } from './frameToTexture.js'

// Space-themed world props: planets, space stations, asteroids, and a
// pulsar beacon instead of city buildings. Pink/purple/white palette.
// NOTE: BootScene passes 'A'/'T'/'G' as signage/window colors for the
// station and kiosk variants — those keys must stay in this legend.
export const BUILDING_LEGEND = {
  '1': '#ff006e', // hot pink
  '4': '#ff5ca8', // light pink highlight
  '2': '#8338ec', // purple
  '3': '#c77dff', // light purple
  '5': '#3a1a6e', // deep purple shadow / crater
  D: '#4a3f6b',   // asteroid rock
  d: '#362e52',   // rock shadow
  X: '#ffffff',   // white
  S: '#ffe3f2',   // pinkish star sparkle
  A: '#ff006e',   // signage: pink
  T: '#c77dff',   // signage: light purple
  G: '#ffffff',   // signage: white
}

const W = 40
const H = 40

// Filled circle — planets and asteroids should be round, not boxy.
function disc(g, cx, cy, r, ch) {
  for (let y = 0; y < g.length; y++) {
    for (let x = 0; x < g[0].length; x++) {
      const dx = x - cx
      const dy = y - cy
      if (dx * dx + dy * dy <= r * r) g[y][x] = ch
    }
  }
}

// About district: a ringed pink planet (the home world / spawn hub).
export function buildHouseFrame() {
  const g = makeGrid(W, H, '.')
  disc(g, 20, 20, 13, '1')
  // Craters
  disc(g, 14, 15, 3, '4')
  disc(g, 25, 24, 2, '5')
  disc(g, 22, 12, 2, '5')
  disc(g, 13, 26, 2, '4')
  // Saturn-style ring cutting across
  rect(g, 2, 21, 36, 2, '3')
  rect(g, 0, 22, 40, 1, '2')
  // Twinkles
  px(g, 5, 6, 'S')
  px(g, 34, 9, 'S')
  return toRows(g)
}

// Experience Row: orbital space stations — hub + solar wings; window
// color (A/T/G) differentiates the three employers.
export function buildOfficeFrame(signChar = 'A') {
  const g = makeGrid(W, H, '.')
  // Solar panel wings
  rect(g, 0, 14, 10, 12, '2')
  rect(g, 30, 14, 10, 12, '2')
  rect(g, 1, 16, 8, 1, '3')
  rect(g, 31, 16, 8, 1, '3')
  rect(g, 1, 20, 8, 1, '3')
  rect(g, 31, 20, 8, 1, '3')
  rect(g, 1, 24, 8, 1, '3')
  rect(g, 31, 24, 8, 1, '3')
  // Central hub
  disc(g, 20, 20, 9, 'D')
  disc(g, 20, 20, 7, '3')
  // Windows (signage color)
  rect(g, 16, 17, 3, 3, signChar)
  rect(g, 21, 17, 3, 3, signChar)
  rect(g, 18, 22, 4, 2, signChar)
  // Antenna + beacon light
  rect(g, 19, 6, 2, 6, 'X')
  px(g, 19, 4, '1')
  px(g, 20, 4, '1')
  // Docking struts
  rect(g, 19, 29, 2, 6, 'D')
  return toRows(g)
}

// Projects Tech Park: asteroids with a colored beacon marker per project.
export function buildKioskFrame(signChar = 'A') {
  const g = makeGrid(W, H, '.')
  // Irregular rock: two overlapping discs
  disc(g, 17, 24, 10, 'D')
  disc(g, 25, 20, 8, 'D')
  // Shadowed underside + craters
  disc(g, 16, 28, 5, 'd')
  disc(g, 26, 17, 2, 'd')
  disc(g, 13, 20, 2, 'd')
  // Beacon mast + project-colored light
  rect(g, 21, 8, 2, 8, 'X')
  rect(g, 19, 5, 6, 4, signChar)
  px(g, 18, 6, 'S')
  px(g, 25, 6, 'S')
  return toRows(g)
}

// Skills district: launch-tower rocket with orbital rings of cert lights.
export function buildTowerFrame() {
  const g = makeGrid(W, H, '.')
  // Rocket body
  rect(g, 16, 8, 8, 24, 'X')
  rect(g, 17, 4, 6, 4, '1') // nose cone
  px(g, 19, 3, '1')
  px(g, 20, 3, '1')
  // Porthole windows
  disc(g, 20, 14, 2, '2')
  disc(g, 20, 22, 2, '2')
  // Fins
  rect(g, 12, 26, 4, 6, '1')
  rect(g, 24, 26, 4, 6, '1')
  // Exhaust glow
  rect(g, 17, 32, 6, 2, '4')
  rect(g, 18, 34, 4, 2, '3')
  // Orbital rings with cert lights
  rect(g, 6, 18, 10, 1, '3')
  rect(g, 24, 18, 10, 1, '3')
  px(g, 8, 17, 'S')
  px(g, 31, 17, 'S')
  return toRows(g)
}

// Contact: a pulsar — the brightest object on the map, radiating rays.
export function buildBeaconFrame() {
  const g = makeGrid(W, H, '.')
  // Radiating rays
  rect(g, 19, 2, 2, 36, '5')
  rect(g, 2, 19, 36, 2, '5')
  rect(g, 19, 6, 2, 28, '2')
  rect(g, 6, 19, 28, 2, '2')
  // Diagonal sparks
  px(g, 10, 10, '3')
  px(g, 29, 10, '3')
  px(g, 10, 29, '3')
  px(g, 29, 29, '3')
  // Core star
  disc(g, 20, 20, 7, '4')
  disc(g, 20, 20, 5, '1')
  disc(g, 20, 20, 3, 'X')
  // Twinkles
  px(g, 20, 8, 'S')
  px(g, 8, 20, 'S')
  px(g, 32, 20, 'S')
  px(g, 20, 32, 'S')
  return toRows(g)
}

// "Beyond the Code" plaza: small moons/space-objects per interest.
export function buildMonumentFrame(kind) {
  const g = makeGrid(28, 28, '.')
  switch (kind) {
    case 'arvr': // VR headset floating in space
      rect(g, 4, 9, 20, 10, '2')
      rect(g, 6, 11, 6, 6, 'X')
      rect(g, 16, 11, 6, 6, 'X')
      rect(g, 2, 7, 3, 12, '5')
      rect(g, 23, 7, 3, 12, '5')
      px(g, 13, 5, 'S')
      break
    case 'leaf': // leaf-shaped green?—no: nebula bloom (fashion)
      disc(g, 14, 14, 9, '3')
      disc(g, 11, 11, 4, '4')
      disc(g, 18, 17, 3, '1')
      px(g, 5, 4, 'S')
      px(g, 23, 22, 'S')
      break
    case 'drum': // spinning disc / rhythm planet
      disc(g, 14, 14, 9, '1')
      rect(g, 5, 13, 18, 3, 'X')
      disc(g, 14, 14, 3, '4')
      px(g, 14, 3, 'S')
      break
    case 'dance': // comet with a flowing tail
      disc(g, 19, 9, 5, 'X')
      disc(g, 19, 9, 3, '4')
      rect(g, 4, 14, 12, 2, '3')
      rect(g, 2, 18, 10, 2, '2')
      rect(g, 7, 22, 8, 1, '5')
      break
    case 'ball': // orbiting sphere with moon
      disc(g, 13, 15, 8, '2')
      disc(g, 10, 12, 3, '3')
      disc(g, 23, 6, 2, '4')
      px(g, 25, 22, 'S')
      break
    case 'gradcap': // satellite with panels (graduation)
      rect(g, 4, 6, 20, 8, '2')
      rect(g, 6, 8, 16, 4, '5')
      rect(g, 12, 14, 4, 8, 'X')
      rect(g, 8, 22, 12, 3, '1')
      px(g, 14, 3, 'S')
      break
    default:
      disc(g, 14, 14, 8, '2')
  }
  return toRows(g)
}

// Hidden easter-egg prop — a glowing "?" artifact adrift in a far corner.
export function buildEasterEggFrame() {
  const g = makeGrid(20, 20, '.')
  rect(g, 6, 2, 8, 3, '3')
  rect(g, 13, 5, 3, 4, '3')
  rect(g, 9, 9, 4, 3, '3')
  rect(g, 9, 12, 3, 2, '3')
  rect(g, 9, 16, 3, 3, '1')
  px(g, 3, 4, 'S')
  px(g, 17, 14, 'S')
  return toRows(g)
}

export const BUILDING_WIDTH = W
export const BUILDING_HEIGHT = H
