import { PALETTE } from './palette.js'
import { makeGrid, rect, px, toRows } from './frameToTexture.js'

// Space-themed ground tiles: starfield and nebula clouds instead of
// circuit board. Dark space background with scattered stars and nebula
// wisps to match the cosmic theme of the game world. Kept low-contrast
// so planets/stations/props stay the visual focus.
export const TILE_LEGEND = {
  B: PALETTE.bg,           // deep space background
  N: '#141936',            // nebula dark wisp
  n: '#1e2547',            // nebula lighter wisp
  S: '#d8d4f2',            // dim white star
  W: '#ffffff',            // bright white star
  a: PALETTE.accent,       // pink accent star
  t: PALETTE.accent2,      // purple accent star
}

const SIZE = 16

// Plain starfield tile — mostly empty space with a few dim stars.
export function buildPlainTileFrame() {
  const g = makeGrid(SIZE, SIZE, 'B')
  px(g, 3, 2, 'S')
  px(g, 11, 5, 'S')
  px(g, 6, 10, 'S')
  px(g, 13, 13, 'S')
  px(g, 1, 14, 'S')
  return toRows(g)
}

// Nebula variant — cloud wisps, denser stars, one accent twinkle.
export function buildTraceTileFrame() {
  const g = makeGrid(SIZE, SIZE, 'B')
  // Nebula wisps
  rect(g, 2, 3, 7, 3, 'N')
  rect(g, 9, 9, 6, 4, 'N')
  rect(g, 4, 4, 3, 1, 'n')
  rect(g, 11, 10, 3, 1, 'n')
  // Stars
  px(g, 8, 1, 'S')
  px(g, 14, 4, 'S')
  px(g, 2, 8, 'S')
  px(g, 6, 14, 'S')
  px(g, 12, 6, 'W')
  // Accent twinkles
  px(g, 5, 6, 'a')
  px(g, 10, 12, 't')
  return toRows(g)
}

export const TILE_SIZE = SIZE
