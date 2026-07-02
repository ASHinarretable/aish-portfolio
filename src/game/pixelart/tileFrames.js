import { PALETTE } from './palette.js'
import { makeGrid, rect, px, toRows } from './frameToTexture.js'

// "Circuit-board city at night" ground tile — echoes the classic site's
// .hero-grid graph-paper background, tiled across the world instead of
// generic grass. Kept low-contrast so buildings/props stay the visual
// focus; a rarer "trace" variant adds a faint animated-feeling accent.
export const TILE_LEGEND = {
  B: PALETTE.bg,
  g: PALETTE.border,
  a: PALETTE.accent,
  t: PALETTE.accent2,
}

const SIZE = 16

export function buildPlainTileFrame() {
  const g = makeGrid(SIZE, SIZE, 'B')
  rect(g, 0, SIZE - 1, SIZE, 1, 'g')
  rect(g, SIZE - 1, 0, 1, SIZE, 'g')
  return toRows(g)
}

export function buildTraceTileFrame() {
  const g = makeGrid(SIZE, SIZE, 'B')
  rect(g, 0, SIZE - 1, SIZE, 1, 'g')
  rect(g, SIZE - 1, 0, 1, SIZE, 'g')
  rect(g, 2, 7, 10, 1, 'g')
  rect(g, 7, 2, 1, 10, 'g')
  px(g, 7, 7, 'a')
  return toRows(g)
}

export const TILE_SIZE = SIZE
