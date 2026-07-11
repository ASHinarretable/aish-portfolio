import { PALETTE } from './palette.js'
import { makeGrid, rect, px, toRows } from './frameToTexture.js'

// 20x28 hand-authored character based on the reference art: voluminous
// curly black hair, black headphones (purple accent), cream knit
// sweater, brown belt, blue jeans, white sneakers. Built from
// rectangular regions; left-facing frames come from setFlipX in
// WorldScene, so only the right-facing side profile is authored.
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
  E: PALETTE.belt,
  X: PALETTE.headphones,
  Q: PALETTE.headphonesBracket,
}

export const PLAYER_WIDTH = 20
export const PLAYER_HEIGHT = 28

// Shared torso/legs for front and back views (rows 11-24).
function body(g) {
  // Sweater
  rect(g, 5, 11, 10, 8, 'C')
  rect(g, 7, 11, 6, 1, 'c') // collar shadow
  rect(g, 10, 13, 1, 5, 'c') // cardigan button line
  // Arms + hands
  rect(g, 3, 12, 2, 6, 'C')
  rect(g, 15, 12, 2, 6, 'C')
  rect(g, 3, 18, 2, 2, 'S')
  rect(g, 15, 18, 2, 2, 'S')
  // Curls falling over the shoulders (drawn after arms, so on top)
  rect(g, 2, 10, 3, 4, 'H')
  rect(g, 15, 10, 3, 4, 'H')
  px(g, 3, 12, 'h')
  px(g, 16, 11, 'h')
  // Belt
  rect(g, 5, 19, 10, 1, 'E')
  // Jeans, split into two legs
  rect(g, 5, 20, 10, 5, 'P')
  rect(g, 9, 22, 2, 3, '.')
  rect(g, 5, 20, 10, 1, 'p')
}

function withShoes(g, leftY, rightY) {
  rect(g, 4, leftY, 5, 3, 'B')
  rect(g, 11, rightY, 5, 3, 'B')
  return g
}

function front() {
  const g = makeGrid(PLAYER_WIDTH, PLAYER_HEIGHT)
  // Curly hair mass
  rect(g, 6, 0, 8, 1, 'H')
  rect(g, 4, 1, 12, 2, 'H')
  rect(g, 3, 3, 14, 3, 'H')
  rect(g, 2, 6, 16, 4, 'H')
  px(g, 5, 2, 'h')
  px(g, 14, 4, 'h')
  px(g, 3, 8, 'h')
  // Face framed by hair
  rect(g, 6, 5, 8, 5, 'S')
  px(g, 8, 7, 's')
  px(g, 11, 7, 's')
  // Headphones: band over the hair + ear cups
  rect(g, 5, 0, 10, 1, 'X')
  px(g, 4, 1, 'X')
  px(g, 15, 1, 'X')
  rect(g, 2, 6, 2, 4, 'X')
  rect(g, 16, 6, 2, 4, 'X')
  px(g, 2, 7, 'Q')
  px(g, 17, 7, 'Q')
  // Neck
  rect(g, 9, 10, 2, 1, 'S')
  body(g)
  return g
}

function back() {
  const g = makeGrid(PLAYER_WIDTH, PLAYER_HEIGHT)
  // Hair covers the whole head from behind
  rect(g, 6, 0, 8, 1, 'H')
  rect(g, 4, 1, 12, 2, 'H')
  rect(g, 3, 3, 14, 4, 'H')
  rect(g, 2, 7, 16, 4, 'H')
  px(g, 7, 3, 'h')
  px(g, 12, 5, 'h')
  px(g, 5, 8, 'h')
  px(g, 14, 9, 'h')
  // Headphone band + cup edges peeking past the hair
  rect(g, 5, 0, 10, 1, 'X')
  rect(g, 2, 6, 2, 4, 'X')
  rect(g, 16, 6, 2, 4, 'X')
  body(g)
  return g
}

function side(stride = 0) {
  // Facing right. `stride` spreads the feet to fake a walk cycle.
  const g = makeGrid(PLAYER_WIDTH, PLAYER_HEIGHT)
  // Hair: big curly mass at the back of the head, trailing down
  rect(g, 3, 0, 11, 2, 'H')
  rect(g, 2, 2, 12, 4, 'H')
  rect(g, 1, 6, 11, 4, 'H')
  rect(g, 2, 10, 8, 3, 'H')
  px(g, 4, 3, 'h')
  px(g, 8, 7, 'h')
  px(g, 4, 11, 'h')
  // Face profile
  rect(g, 12, 4, 5, 5, 'S')
  px(g, 14, 6, 's')
  px(g, 17, 7, 'S') // nose bump
  // Headphones: band over the top, cup over the ear
  rect(g, 4, 0, 9, 1, 'X')
  px(g, 12, 1, 'X')
  rect(g, 10, 4, 3, 5, 'X')
  px(g, 11, 6, 'Q')
  // Neck
  rect(g, 11, 9, 3, 2, 'S')
  // Sweater
  rect(g, 4, 11, 11, 8, 'C')
  rect(g, 6, 11, 8, 1, 'c')
  // Swinging front arm + hand
  rect(g, 12, 13, 3, 5, 'C')
  rect(g, 13, 18, 2, 2, 'S')
  // Curls over the shoulder (on top of sweater)
  rect(g, 2, 11, 4, 3, 'H')
  // Belt + jeans
  rect(g, 4, 19, 11, 1, 'E')
  rect(g, 5, 20, 9, 5, 'P')
  rect(g, 9, 20, 1, 5, 'p')
  // Feet spread by stride
  rect(g, 4 - stride, 25, 5, 3, 'B')
  rect(g, 10 + stride, 25, 5, 3, 'B')
  return g
}

export function buildPlayerFrames() {
  return {
    idleDown: toRows(withShoes(front(), 25, 25)),
    walkDown0: toRows(withShoes(front(), 24, 25)),
    walkDown1: toRows(withShoes(front(), 25, 24)),
    idleUp: toRows(withShoes(back(), 25, 25)),
    walkUp0: toRows(withShoes(back(), 24, 25)),
    walkUp1: toRows(withShoes(back(), 25, 24)),
    idleSide: toRows(side(0)),
    walkSide0: toRows(side(1)),
    walkSide1: toRows(side(-1)),
  }
}
