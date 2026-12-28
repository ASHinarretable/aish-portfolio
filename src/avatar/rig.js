import atlas from './atlas.json'
import { assetUrl } from '../utils/assetUrl.js'

// The avatar is one drawing cut into nine parts. Everything that shows her
// (page, project scene, story intro, game sprite) goes through drawAvatar(),
// so she looks and moves the same everywhere. Coordinates are the pixels of
// the original drawing: feet at y = 1058, belt at y = 455, top of hair at y = 29.
export const FEET = 1058
export const BELT = 462
export const CENTRE = 231

const JOINT = {
  headX: 231, headY: 262,
  upL: [131, 340], foL: [119, 448],
  upR: [331, 340], foR: [343, 448],
}
const HAND = { L: [98, 610], R: [364, 610] }

const REST = {
  bob: 0, lean: 0, head: 0,
  upL: 0, foL: 0, upR: 0, foR: 0, // degrees; positive is clockwise on screen
  legL: 0, legR: 0, // 0..1 lift
  swingL: 0, swingR: 0, // leg swing from the hip, degrees
  blink: 0, smile: 0, talk: 0, back: false,
}

let sheet
let sheetPromise
export function loadAvatar() {
  sheetPromise ??= new Promise((resolve, reject) => {
    const img = new Image()
    img.onload = () => { sheet = img; resolve(img) }
    img.onerror = reject
    img.src = assetUrl('avatar.webp')
  })
  return sheetPromise
}

const rad = (d) => (d * Math.PI) / 180

function part(ctx, name) {
  const p = atlas[name]
  ctx.drawImage(sheet, p.sx, p.sy, p.w, p.h, p.x, p.y, p.w, p.h)
}

function spin(ctx, [x, y], deg) {
  ctx.translate(x, y)
  ctx.rotate(rad(deg))
  ctx.translate(-x, -y)
}

function arm(ctx, side, pose) {
  ctx.save()
  spin(ctx, JOINT[`up${side}`], pose[`up${side}`])
  ctx.save()
  spin(ctx, JOINT[`fo${side}`], pose[`fo${side}`])
  part(ctx, `fo${side}`)
  ctx.restore()
  part(ctx, `up${side}`)
  ctx.restore()
}

function leg(ctx, side, lift, swing) {
  const y0 = 575
  ctx.save()
  spin(ctx, [side === 'L' ? 178 : 284, y0], swing)
  ctx.translate(0, y0 - lift * 6)
  ctx.scale(1, 1 - lift * 0.1)
  ctx.translate(0, -y0)
  part(ctx, `leg${side}`)
  ctx.restore()
}

function face(ctx, { blink, smile, talk }) {
  if (blink > 0.5) {
    ctx.fillStyle = '#b98055'
    ctx.fillRect(168, 158, 41, 28)
    ctx.fillRect(252, 158, 41, 28)
    ctx.fillStyle = '#1c0d12'
    ctx.fillRect(168, 178, 41, 6)
    ctx.fillRect(252, 178, 41, 6)
  }
  if (talk > 0.3) {
    ctx.fillStyle = '#5a1b1c'
    ctx.fillRect(214, 216, 33, 6 + talk * 12)
    ctx.fillStyle = '#c4625c'
    ctx.fillRect(220, 219 + talk * 10, 21, 5)
  }
  if (smile > 0.4) {
    ctx.fillStyle = '#6e2c22'
    ctx.fillRect(203, 210, 6, 7)
    ctx.fillRect(252, 210, 6, 7)
  }
}

// Draws her with the original drawing's coordinate system already applied.
export function drawAvatar(ctx, overrides) {
  if (!sheet) return
  const pose = { ...REST, ...overrides }
  ctx.save()
  leg(ctx, 'L', pose.legL, pose.swingL)
  leg(ctx, 'R', pose.legR, pose.swingR)
  ctx.translate(0, pose.bob)
  spin(ctx, [CENTRE, 560], pose.lean)
  part(ctx, 'body')
  // A lifted arm passes in front of her hair; a resting one sits behind it.
  const front = ['L', 'R'].filter((s) => Math.abs(pose[`up${s}`]) + Math.abs(pose[`fo${s}`]) > 100)
  for (const s of ['L', 'R']) if (!front.includes(s)) arm(ctx, s, pose)
  ctx.save()
  spin(ctx, [JOINT.headX, JOINT.headY], pose.head)
  part(ctx, pose.back ? 'back' : 'head')
  if (!pose.back) face(ctx, pose)
  ctx.restore()
  for (const s of front) arm(ctx, s, pose)
  ctx.restore()
}

// Where a hand ends up for a pose, so props can follow it.
export function handAt(side, overrides) {
  const pose = { ...REST, ...overrides }
  const turn = ([x, y], [cx, cy], deg) => {
    const a = rad(deg)
    const dx = x - cx
    const dy = y - cy
    return [cx + dx * Math.cos(a) - dy * Math.sin(a), cy + dx * Math.sin(a) + dy * Math.cos(a)]
  }
  let p = turn(HAND[side], JOINT[`fo${side}`], pose[`fo${side}`])
  p = turn(p, JOINT[`up${side}`], pose[`up${side}`])
  p = turn(p, [CENTRE, 560], pose.lean)
  return [p[0], p[1] + pose.bob]
}
