import { PALETTE } from './palette.js'
import { makeGrid, rect, toRows } from './frameToTexture.js'

// 16x22 hand-authored humanoid, built from rectangular regions rather
// than hand-typed ASCII art (much less error-prone for a symmetric
// character shape). Left/right facing frames are authored once, facing
// right — WorldScene/Player mirrors via setFlipX for the left direction.
export const PLAYER_LEGEND = {
  H: PALETTE.hair,
  h: PALETTE.hairShadow,
  S: PALETTE.skin,
  s: PALETTE.skinShadow,
  C: PALETTE.shirt,
  c: PALETTE.shirtShadow,
  P: PALETTE.pants,
  p: PALETTE.pantsShadow,
  B: PALETTE.shoes,
  G: PALETTE.bag,
}

export const PLAYER_WIDTH = 16
export const PLAYER_HEIGHT = 22

function base() {
  const g = makeGrid(PLAYER_WIDTH, PLAYER_HEIGHT)
  // Hair cap
  rect(g, 4, 0, 8, 5, 'H')
  rect(g, 4, 5, 1, 3, 'H')
  rect(g, 11, 5, 1, 3, 'H')
  // Face
  rect(g, 5, 5, 6, 3, 'S')
  rect(g, 7, 8, 2, 1, 'S')
  // Torso
  rect(g, 4, 9, 8, 7, 'C')
  rect(g, 4, 9, 8, 1, 'c')
  rect(g, 11, 9, 1, 6, 'G')
  // Arms
  rect(g, 2, 10, 2, 5, 'C')
  rect(g, 12, 10, 2, 5, 'C')
  rect(g, 2, 15, 2, 2, 'S')
  rect(g, 12, 15, 2, 2, 'S')
  // Pants
  rect(g, 4, 16, 8, 4, 'P')
  rect(g, 7, 16, 2, 4, 'p')
  return g
}

function withShoes(g, leftY, rightY) {
  rect(g, 4, leftY, 4, 2, 'B')
  rect(g, 8, rightY, 4, 2, 'B')
  return g
}

function backOfHead() {
  const g = makeGrid(PLAYER_WIDTH, PLAYER_HEIGHT)
  rect(g, 4, 0, 8, 9, 'H')
  rect(g, 7, 2, 2, 2, 'h') // hair-tie detail
  rect(g, 4, 9, 8, 7, 'C')
  rect(g, 4, 9, 8, 1, 'c')
  rect(g, 11, 9, 1, 6, 'G')
  rect(g, 2, 10, 2, 5, 'C')
  rect(g, 12, 10, 2, 5, 'C')
  rect(g, 2, 15, 2, 2, 'S')
  rect(g, 12, 15, 2, 2, 'S')
  rect(g, 4, 16, 8, 4, 'P')
  rect(g, 7, 16, 2, 4, 'p')
  return g
}

function sideProfile(stride = 0) {
  // Facing right: hair covers the left/back of the head, face profile
  // (with a small nose bump) toward the right edge. `stride` shifts the
  // back/front foot apart slightly to fake a walk cycle.
  const g = makeGrid(PLAYER_WIDTH, PLAYER_HEIGHT)
  rect(g, 3, 0, 8, 5, 'H')
  rect(g, 3, 5, 5, 3, 'H')
  rect(g, 8, 5, 4, 3, 'S')
  rect(g, 11, 6, 1, 1, 'S') // nose bump
  rect(g, 7, 8, 3, 1, 'S')
  rect(g, 3, 9, 9, 7, 'C')
  rect(g, 3, 9, 9, 1, 'c')
  rect(g, 4, 9, 1, 6, 'G')
  rect(g, 10, 11, 3, 5, 'C') // forward arm
  rect(g, 11, 15, 2, 2, 'S') // hand
  rect(g, 4, 16, 8, 4, 'P')
  rect(g, 4 - stride, 20, 4, 2, 'B') // back foot
  rect(g, 8 + stride, 20, 4, 2, 'B') // front foot
  return g
}

export function buildPlayerFrames() {
  return {
    idleDown: toRows(withShoes(base(), 20, 20)),
    walkDown0: toRows(withShoes(base(), 19, 21)),
    walkDown1: toRows(withShoes(base(), 21, 19)),
    idleUp: toRows(withShoes(backOfHead(), 20, 20)),
    walkUp0: toRows(withShoes(backOfHead(), 19, 21)),
    walkUp1: toRows(withShoes(backOfHead(), 21, 19)),
    idleSide: toRows(sideProfile(0)),
    walkSide0: toRows(sideProfile(1)),
    walkSide1: toRows(sideProfile(-1)),
  }
}
