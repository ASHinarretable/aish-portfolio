import { handAt } from './rig.js'

// Each act turns a time in seconds into a pose, plus optional props drawn
// behind or in front of her. They are pure functions, so any act can be
// started, stopped or swapped at any moment.
const { sin, cos, abs, PI, max } = Math
const wave = (t, hz, a = 1) => sin(t * hz * PI * 2) * a

const INK = '#1c2140'
const GOLD = '#eab030'
const BLUE = '#3f7fe0'
const FONT = 'Syne, sans-serif'

const blink = (t) => (t % 3.7 > 3.56 ? 1 : 0)
const calm = (t) => ({ bob: wave(t, 0.35, 2.5), head: wave(t, 0.16, 1.2), blink: blink(t) })

export const chatter = (t) => max(0, sin(t * 19) * 0.6 + sin(t * 11.3) * 0.5)

const JUGGLED = [
  ['AI', '#2f66d0', '#fff'], ['LLM', GOLD, INK], ['RAG', '#d8573f', '#fff'],
  ['MCP', '#1f7a62', '#fff'], ['Py', '#f4f4f0', INK],
]

function ball(ctx, x, y, r, [label, fill, ink], turn) {
  ctx.save()
  ctx.translate(x, y)
  ctx.fillStyle = INK
  ctx.beginPath(); ctx.arc(0, 0, r + 5, 0, PI * 2); ctx.fill()
  ctx.fillStyle = fill
  ctx.beginPath(); ctx.arc(0, 0, r, 0, PI * 2); ctx.fill()
  ctx.rotate(turn)
  ctx.fillStyle = ink
  ctx.font = `800 ${label.length > 2 ? 25 : 34}px ${FONT}`
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillText(label, 0, 3)
  ctx.restore()
}

function note(ctx, x, y, s, a) {
  ctx.save()
  ctx.globalAlpha = a
  ctx.translate(x, y)
  ctx.scale(s, s)
  ctx.fillStyle = BLUE
  ctx.fillRect(0, -56, 7, 56)
  ctx.fillRect(36, -64, 7, 56)
  ctx.fillRect(0, -66, 43, 14)
  ctx.fillRect(-16, -8, 23, 16)
  ctx.fillRect(20, -16, 23, 16)
  ctx.restore()
}

function laptop(ctx, t, y) {
  ctx.save()
  ctx.translate(231, y)
  ctx.fillStyle = INK
  ctx.beginPath(); ctx.roundRect(-128, -152, 256, 170, 14); ctx.fill()
  ctx.fillStyle = '#c9d2e2'
  ctx.beginPath(); ctx.roundRect(-121, -145, 242, 156, 9); ctx.fill()
  ctx.fillStyle = '#dfe6f1'
  ctx.fillRect(-121, -145, 242, 26)
  star(ctx, 0, -66, 30 + wave(t, 0.5, 2), GOLD)
  ctx.fillStyle = INK
  ctx.fillRect(-150, 12, 300, 18)
  ctx.fillStyle = '#aeb9cc'
  ctx.fillRect(-144, 12, 288, 10)
  ctx.restore()
}

export function star(ctx, x, y, r, fill) {
  ctx.fillStyle = fill
  ctx.beginPath()
  for (let i = 0; i < 10; i++) {
    const a = -PI / 2 + (i * PI) / 5
    const q = i % 2 ? r * 0.45 : r
    ctx.lineTo(x + cos(a) * q, y + sin(a) * q)
  }
  ctx.closePath()
  ctx.fill()
}

// An open book seen from the front: two covers, the pages just showing above
// them, and one page lifting over the spine while `turn` runs from 0 to 1.
function book(ctx, y, turn) {
  ctx.save()
  ctx.translate(231, y)
  const page = (x, lift) => {
    ctx.beginPath()
    ctx.moveTo(0, -72)
    ctx.quadraticCurveTo(x * 0.5, -104 - lift, x, -86 - lift)
    ctx.lineTo(x, 60)
    ctx.lineTo(0, 74)
    ctx.closePath()
    ctx.fill()
    ctx.stroke()
  }
  ctx.strokeStyle = INK
  ctx.lineWidth = 6
  ctx.lineJoin = 'round'
  ctx.fillStyle = '#fff6df'
  page(-122, 6)
  page(122, 6)
  if (turn > 0 && turn < 1) page(cos(turn * PI) * 120, sin(turn * PI) * 52)
  for (const s of [-1, 1]) {
    ctx.fillStyle = '#c8452f'
    ctx.beginPath()
    ctx.moveTo(0, -66)
    ctx.lineTo(s * 134, -84)
    ctx.lineTo(s * 134, 72)
    ctx.lineTo(0, 90)
    ctx.closePath()
    ctx.fill()
    ctx.stroke()
  }
  ctx.fillStyle = '#9c3020'
  ctx.fillRect(-11, -66, 22, 156)
  star(ctx, 70, 2, 26, GOLD)
  // Her fingers, curled round the outer edges.
  for (const s of [-1, 1]) for (let i = 0; i < 4; i++) {
    ctx.fillStyle = INK
    ctx.beginPath(); ctx.roundRect(s * 124 - 19, 2 + i * 17, 38, 19, 8); ctx.fill()
    ctx.fillStyle = '#b98055'
    ctx.beginPath(); ctx.roundRect(s * 124 - 15, 5 + i * 17, 30, 13, 5); ctx.fill()
  }
  ctx.restore()
}

const CODE = ['agent.run()', 'pytest -q', 'git push', 'llm.plan()', 'deploy ok', 'retry(3)']

function drum(ctx, t, hit) {
  const k = 1 - hit * 0.03
  ctx.save()
  ctx.translate(231, 540)
  ctx.scale(2 - k, k)
  ctx.fillStyle = INK
  ctx.beginPath(); ctx.roundRect(-172, -96, 344, 192, 60); ctx.fill()
  ctx.fillStyle = '#c8452f'
  ctx.beginPath(); ctx.roundRect(-164, -88, 328, 176, 54); ctx.fill()
  ctx.strokeStyle = '#f6dfa6'
  ctx.lineWidth = 8
  ctx.beginPath()
  for (let i = 0; i <= 8; i++) ctx.lineTo(-120 + i * 30, i % 2 ? 80 : -80)
  ctx.stroke()
  for (const s of [-1, 1]) {
    ctx.fillStyle = INK
    ctx.beginPath(); ctx.ellipse(s * 150, 0, 34, 100, 0, 0, PI * 2); ctx.fill()
    ctx.fillStyle = '#f3ead6'
    ctx.beginPath(); ctx.ellipse(s * 152, 0, 26, 90, 0, 0, PI * 2); ctx.fill()
  }
  ctx.restore()
}

function stick(ctx, [x, y], a) {
  ctx.save()
  ctx.translate(x, y)
  ctx.rotate(a)
  ctx.fillStyle = INK
  ctx.fillRect(-8, -14, 16, 124)
  ctx.fillStyle = '#d9a35b'
  ctx.fillRect(-3, -9, 7, 114)
  ctx.restore()
}

function plane(ctx, x, y, a, s = 1) {
  ctx.save()
  ctx.translate(x, y)
  ctx.rotate(a)
  ctx.scale(s, s)
  ctx.strokeStyle = INK
  ctx.lineWidth = 6
  ctx.lineJoin = 'round'
  for (const [fill, pts] of [['#fff', [[70, -20], [-60, -44], [-26, -4]]], ['#c6d8f0', [[70, -20], [-26, -4], [-34, 34]]], ['#fff', [[70, -20], [-34, 34], [-6, 6]]]]) {
    ctx.fillStyle = fill
    ctx.beginPath()
    pts.forEach((p) => ctx.lineTo(...p))
    ctx.closePath()
    ctx.fill()
    ctx.stroke()
  }
  ctx.restore()
}

export const ACTS = {
  idle: (t) => ({ pose: { ...calm(t), upL: wave(t, 0.35, 1), upR: wave(t, 0.35, -1), smile: 1 } }),

  talk: (t) => ({ pose: { ...calm(t), upR: -16, foR: -104 + wave(t, 0.7, 9), upL: 3, talk: chatter(t), smile: 1 } }),

  wave: (t) => ({ pose: { ...calm(t), head: 3 + wave(t, 0.5, 2), upR: -58, foR: -104 + wave(t, 1.7, 17), upL: 2, smile: 1 } }),

  vibe: (t) => ({
    pose: { bob: abs(wave(t, 0.9, 9)), head: wave(t, 0.9, 6), lean: wave(t, 0.45, 1.6), upL: 8 + wave(t, 0.9, 4), upR: -8 + wave(t, 0.9, 4), blink: t % 6 > 2.5 ? 1 : 0, smile: 1 },
    behind: (ctx) => {
      for (let i = 0; i < 4; i++) {
        const k = (t * 0.28 + i / 4) % 1
        const s = i % 2 ? 1 : -1
        note(ctx, 231 + s * (190 + k * 70) + wave(t + i, 0.6, 14), 250 - k * 260, 0.75 + (i % 3) * 0.2, sin(k * PI))
      }
    },
  }),

  code: (t) => ({
    pose: { ...calm(t), head: wave(t, 0.2, 2), upL: -6, foL: -52 + wave(t, 4.1, 3), upR: 6, foR: 52 + wave(t, 3.7, 3) },
    behind: (ctx) => {
      ctx.font = '400 30px "DM Mono", monospace'
      ctx.textBaseline = 'middle'
      CODE.forEach((line, i) => {
        const k = (t * 0.16 + i / CODE.length) % 1
        ctx.globalAlpha = sin(k * PI) * 0.95
        const left = i % 2
        ctx.textAlign = left ? 'right' : 'left'
        const w = ctx.measureText(line).width + 32
        const x = left ? 40 : 420
        const y = 400 - k * 400
        ctx.fillStyle = INK
        ctx.beginPath(); ctx.roundRect(left ? x - w + 16 : x - 16, y - 25, w, 50, 10); ctx.fill()
        ctx.fillStyle = i % 3 ? '#e8eefb' : '#ffcf5c'
        ctx.fillText(line, x, y + 2)
      })
      ctx.globalAlpha = 1
    },
    front: (ctx) => laptop(ctx, t, 506 + wave(t, 0.35, 2)),
  }),

  present: (t) => {
    const pose = { ...calm(t), upL: 58, foL: 48 + wave(t, 0.4, 5), upR: -58, foR: -48 + wave(t, 0.4, 5), smile: 1 }
    return { pose }
  },

  read: (t) => {
    const pose = { ...calm(t), head: wave(t, 0.14, 2.5), upL: 16, foL: -30, upR: -16, foR: 30, smile: 1 }
    return { pose, front: (ctx) => book(ctx, 424 + pose.bob, ((t + 1.5) % 3.2) / 0.8) }
  },

  juggle: (t) => {
    const n = JUGGLED.length
    const beat = 0.46
    const toss = wave(t, 0.5 / beat, 9)
    const base = { ...calm(t), smile: 1, upL: 26, foL: 76, upR: -26, foR: -76 }
    const pose = { ...base, head: wave(t, 0.5 / beat, 2.5), foL: 76 + toss, foR: -76 + toss }
    const hands = [handAt('L', base), handAt('R', base)].map(([x, y]) => [x, y - 46])
    return {
      pose,
      front: (ctx) => {
        JUGGLED.forEach((b, i) => {
          const u = t / beat + i
          const throwNo = Math.floor(u / n) + i
          const k = (u % n) / n
          const from = hands[throwNo % 2]
          const to = hands[(throwNo + 1) % 2]
          const hold = 0.14
          const f = max(0, (k - hold) / (1 - hold))
          const dip = k < hold ? sin((k / hold) * PI) * 20 : 0
          ball(ctx, from[0] + (to[0] - from[0]) * f, from[1] + dip - 1800 * f * (1 - f), 43, b, wave(t + i, 0.25, 0.35))
        })
      },
    }
  },

  dhol: (t) => {
    const b = t * 2.2
    const hitL = max(0, 1 - ((b % 1) * 4))
    const hitR = max(0, 1 - (((b + 0.5) % 1) * 4))
    const swing = (u) => abs(cos(u * PI)) ** 2
    const l = swing(b)
    const r = swing(b + 0.5)
    const pose = { bob: -abs(wave(t, 1.1, 8)), head: wave(t, 1.1, 5), lean: wave(t, 0.55, 2), upL: 34 - l * 14, foL: 22 - l * 34, upR: -34 + r * 14, foR: -22 + r * 34, blink: blink(t), smile: 1 }
    return {
      pose,
      front: (ctx) => {
        drum(ctx, t, max(hitL, hitR))
        stick(ctx, handAt('L', pose), -0.9 - l * 0.25)
        stick(ctx, handAt('R', pose), 0.9 + r * 0.25)
        ctx.fillStyle = GOLD
        for (const [h, s] of [[hitL, -1], [hitR, 1]]) {
          if (h > 0) for (let i = 0; i < 3; i++) {
            const a = -0.5 + i * 0.5
            ctx.save(); ctx.globalAlpha = h; ctx.translate(231 + s * 215, 520); ctx.rotate(s > 0 ? a : PI - a)
            ctx.fillRect(18 + (1 - h) * 40, -5, 40, 10); ctx.restore()
          }
        }
      },
    }
  },

  bye: (t) => {
    const k = (t % 5) / 5
    const thrown = k > 0.42
    const f = max(0, (k - 0.42) / 0.58)
    const wind = k < 0.3 ? 0 : k < 0.42 ? (k - 0.3) / 0.12 : max(0, 1 - f * 5)
    const pose = { ...calm(t), smile: 1, upL: 4, upR: -52 - wind * 22, foR: thrown ? -92 + wave(t, 1.6, 15) : -100 + wind * 26 }
    const [hx, hy] = handAt('R', pose)
    return {
      pose,
      front: (ctx) => {
        if (!thrown) plane(ctx, hx + 6, hy - 40, -0.35 - wind * 0.3, 1.15)
        else {
          ctx.save()
          ctx.globalAlpha = 1 - f ** 3
          plane(ctx, hx - f * 560, hy - 40 - sin(f * PI * 0.9) * 170, PI + 0.25 - f * 0.4, 1.15 - f * 0.5)
          ctx.restore()
        }
      },
    }
  },

  walk: (t) => {
    const s = wave(t, 1.5)
    return { pose: { bob: -abs(s) * 9, head: s * 1.5, upL: s * 7, foL: s * 7, upR: s * 7, foR: s * 7, legL: max(0, s), legR: max(0, -s), blink: blink(t), smile: 1 } }
  },
}
