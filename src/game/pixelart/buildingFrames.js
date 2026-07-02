import { PALETTE } from './palette.js'
import { makeGrid, rect, px, toRows } from './frameToTexture.js'

// Bold, simple silhouettes read best at small pixel-art scale — these
// favor recognizable shapes over fine detail. Shared legend covers most
// pieces; a couple of monument variants add one-off characters.
export const BUILDING_LEGEND = {
  W: PALETTE.panel2, // wall
  w: PALETTE.border, // wall shadow / trim
  R: PALETTE.panel, // roof
  D: PALETTE.pantsShadow, // door
  A: PALETTE.accent,
  T: PALETTE.accent2,
  G: PALETTE.shirt,
  O: PALETTE.outline,
  X: PALETTE.white,
}

const W = 40
const H = 40

// A generic small office/house block: flat roof trim, body, door, and a
// colored signage strip so each building in a row reads as distinct.
export function buildOfficeFrame(signChar = 'A') {
  const g = makeGrid(W, H, '.')
  rect(g, 2, 4, W - 4, 4, 'R') // roof band
  rect(g, 2, 8, W - 4, H - 16, 'W') // body
  rect(g, 2, 8, W - 4, 1, 'w') // top trim shadow
  rect(g, 4, 12, 8, 8, signChar) // window (colored = signage)
  rect(g, W - 12, 12, 8, 8, signChar)
  rect(g, W / 2 - 4, H - 16, 8, 12, 'D') // door
  return toRows(g)
}

export function buildHouseFrame() {
  const g = makeGrid(W, H, '.')
  // Pitched roof, stepped triangle
  const roofRows = 8
  for (let i = 0; i < roofRows; i++) {
    const inset = i * 2
    rect(g, 2 + inset, 2 + i, W - 4 - inset * 2, 1, 'R')
  }
  rect(g, 2, 10, W - 4, H - 18, 'W')
  rect(g, 2, 10, W - 4, 1, 'w')
  rect(g, 6, 16, 9, 9, 'T') // window (accent2 — matches "About" being the personal hub)
  rect(g, W - 15, 16, 9, 9, 'T')
  rect(g, W / 2 - 4, H - 14, 8, 10, 'D')
  return toRows(g)
}

// Small project kiosk — a stall with an awning, differentiated by the
// signage color passed in (reuses each project's existing accent).
export function buildKioskFrame(signChar = 'A') {
  const g = makeGrid(W, H, '.')
  rect(g, 0, 6, W, 4, signChar) // awning
  rect(g, 2, 10, W - 4, H - 20, 'W')
  rect(g, 4, 14, W - 8, 10, 'w') // counter opening
  rect(g, W / 2 - 6, 16, 12, 6, signChar) // sign
  rect(g, 2, H - 10, W - 4, 4, 'w') // base
  return toRows(g)
}

// Tall server-rack tower for the Skills district, with small blinking
// light dots standing in for certification badges around its base.
export function buildTowerFrame() {
  const g = makeGrid(W, H, '.')
  rect(g, W / 2 - 10, 0, 20, H - 8, 'W')
  for (let y = 4; y < H - 12; y += 6) {
    rect(g, W / 2 - 7, y, 14, 3, 'w')
    px(g, W / 2 - 5, y + 1, 'A')
    px(g, W / 2 + 4, y + 1, 'T')
  }
  rect(g, W / 2 - 14, H - 8, 28, 8, 'R')
  return toRows(g)
}

export function buildCertLightFrame(char = 'A') {
  const g = makeGrid(12, 12, '.')
  rect(g, 3, 2, 6, 6, char)
  rect(g, 4, 8, 4, 3, 'w')
  px(g, 3, 2, '.')
  px(g, 8, 2, '.')
  return toRows(g)
}

// Contact Beacon — the brightest structure on the map, a tall glowing
// signal tower marking the "final destination".
export function buildBeaconFrame() {
  const g = makeGrid(W, H, '.')
  rect(g, W / 2 - 2, 0, 4, H - 10, 'A')
  rect(g, W / 2 - 8, 4, 16, 4, 'T')
  rect(g, W / 2 - 12, 12, 24, 4, 'T')
  rect(g, W / 2 - 10, H - 10, 20, 10, 'W')
  rect(g, W / 2 - 4, H - 8, 8, 6, 'A')
  return toRows(g)
}

// "Beyond the Code" monument props — simplified iconic silhouettes.
export function buildMonumentFrame(kind) {
  const g = makeGrid(28, 28, '.')
  switch (kind) {
    case 'arvr': // headset
      rect(g, 4, 8, 20, 10, 'W')
      rect(g, 6, 10, 6, 6, 'T')
      rect(g, 16, 10, 6, 6, 'T')
      rect(g, 2, 6, 3, 14, 'w')
      rect(g, 23, 6, 3, 14, 'w')
      break
    case 'leaf': // sustainable fashion
      rect(g, 10, 2, 8, 20, 'G')
      rect(g, 6, 6, 6, 6, 'G')
      rect(g, 16, 6, 6, 6, 'G')
      rect(g, 6, 16, 6, 6, 'G')
      rect(g, 16, 16, 6, 6, 'G')
      rect(g, 13, 22, 2, 4, 'w')
      break
    case 'drum': // Dhol Tasha
      rect(g, 4, 8, 20, 14, 'W')
      rect(g, 4, 8, 20, 3, 'X')
      rect(g, 4, 19, 20, 3, 'X')
      rect(g, 2, 10, 2, 10, 'w')
      rect(g, 24, 10, 2, 10, 'w')
      break
    case 'dance': // dance/drama figure
      rect(g, 12, 2, 4, 4, 'X')
      rect(g, 10, 6, 8, 10, 'T')
      rect(g, 4, 8, 6, 3, 'T')
      rect(g, 18, 8, 6, 3, 'T')
      rect(g, 10, 16, 3, 10, 'w')
      rect(g, 15, 16, 3, 10, 'w')
      break
    case 'ball': // throwball
      rect(g, 6, 6, 16, 16, 'W')
      rect(g, 6, 12, 16, 4, 'w')
      rect(g, 12, 6, 4, 16, 'w')
      break
    case 'gradcap':
      rect(g, 2, 10, 24, 3, 'W')
      rect(g, 10, 4, 8, 8, 'W')
      rect(g, 13, 13, 2, 8, 'w')
      px(g, 13, 21, 'A')
      break
    default:
      rect(g, 6, 6, 16, 16, 'W')
  }
  return toRows(g)
}

// Hidden easter-egg prop — a small glowing "?" marker tucked in a far
// corner of the map, off the main paths between districts.
export function buildEasterEggFrame() {
  const g = makeGrid(20, 20, '.')
  rect(g, 6, 2, 8, 3, 'T')
  rect(g, 13, 5, 3, 4, 'T')
  rect(g, 9, 9, 4, 3, 'T')
  rect(g, 9, 12, 3, 2, 'T')
  rect(g, 9, 16, 3, 3, 'A')
  return toRows(g)
}

export const BUILDING_WIDTH = W
export const BUILDING_HEIGHT = H
