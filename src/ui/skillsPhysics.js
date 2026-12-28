// Matter.js ships inside Phaser, which the project already depends on.
import Body from 'phaser/src/physics/matter-js/lib/body/Body.js'
import Composite from 'phaser/src/physics/matter-js/lib/body/Composite.js'
import Constraint from 'phaser/src/physics/matter-js/lib/constraint/Constraint.js'
import Engine from 'phaser/src/physics/matter-js/lib/core/Engine.js'
import Sleeping from 'phaser/src/physics/matter-js/lib/core/Sleeping.js'
import Bodies from 'phaser/src/physics/matter-js/lib/factory/Bodies.js'

const STEP = 1000 / 120
const TOP_SPEED = 26

/** Rigid capsules in a box. `items` are {w, h}; `draw(i, x, y, angle)` places one. */
export function createPile({ items, width, height, draw }) {
  const engine = Engine.create({ enableSleeping: true, positionIterations: 10, velocityIterations: 8 })
  engine.gravity.y = 1
  engine.gravity.scale = 0.0016
  const fixed = { isStatic: true, friction: 0.6, restitution: 0.1 }
  Composite.add(engine.world, [
    Bodies.rectangle(width / 2, height + 100, width + 800, 200, fixed),
    Bodies.rectangle(-100, height / 2 - 2000, 200, height + 6000, fixed),
    Bodies.rectangle(width + 100, height / 2 - 2000, 200, height + 6000, fixed),
  ])
  const bodies = items.map(({ w, h }) => Bodies.rectangle(0, 0, w, h, { chamfer: { radius: h / 2 - 0.5 }, friction: 0.35, frictionStatic: 0.6, frictionAir: 0.008, restitution: 0.22, density: 0.0012, sleepThreshold: 50 }))

  let raf = 0
  let last = 0
  let spare = 0
  let hold = null

  function place(i, x, y, angle) {
    const b = bodies[i]
    Body.setPosition(b, { x, y })
    Body.setAngle(b, angle)
    Body.setVelocity(b, { x: 0, y: 0 })
    Body.setAngularVelocity(b, 0)
    Sleeping.set(b, false)
  }

  function frame(now) {
    spare = Math.min(50, spare + (now - last))
    last = now
    while (spare >= STEP) {
      for (const b of bodies) {
        if (b.isSleeping) continue
        // Ease towards upright, so the words stay readable in the pile.
        Body.setAngularVelocity(b, b.angularVelocity - Math.atan2(Math.sin(b.angle), Math.cos(b.angle)) * 0.0016)
        if (b.speed > TOP_SPEED) Body.setVelocity(b, { x: (b.velocity.x / b.speed) * TOP_SPEED, y: (b.velocity.y / b.speed) * TOP_SPEED })
      }
      Engine.update(engine, STEP)
      spare -= STEP
    }
    bodies.forEach((b, i) => draw(i, b.position.x, b.position.y, b.angle))
    raf = hold || bodies.some((b) => !b.isSleeping) ? requestAnimationFrame(frame) : 0
  }

  return {
    start() {
      if (!bodies[0].world) { Composite.add(engine.world, bodies); bodies[0].world = true }
      if (!raf) { last = performance.now(); raf = requestAnimationFrame(frame) }
    },
    kick() {
      for (const b of bodies) {
        Body.setVelocity(b, { x: (Math.random() - 0.5) * 11, y: -Math.random() * 7 })
        Body.setAngularVelocity(b, (Math.random() - 0.5) * 0.09)
      }
    },
    stop() { cancelAnimationFrame(raf); raf = 0 },
    place,
    drop() {
      // A steady pour, widest pieces first, each with its own lean.
      const order = items.map((_, i) => i).sort(() => Math.random() - 0.5)
      order.forEach((i, n) => {
        const half = items[i].w / 2 + 6
        place(i, half + Math.random() * Math.max(1, width - half * 2), -60 - n * (height / 9), (Math.random() - 0.5) * 0.9)
      })
    },
    grab(i, x, y) {
      const b = bodies[i]
      const [dx, dy] = [x - b.position.x, y - b.position.y]
      Sleeping.set(b, false)
      hold = Constraint.create({ pointA: { x, y }, bodyB: b, pointB: { x: dx, y: dy }, length: 0.01, stiffness: 0.12, damping: 0.12 })
      hold.angleB = b.angle
      Composite.add(engine.world, hold)
      this.start()
    },
    move(x, y) { if (hold) { hold.pointA.x = x; hold.pointA.y = y; for (const b of bodies) Sleeping.set(b, false) } },
    release() { if (hold) { Composite.remove(engine.world, hold); hold = null } },
    dispose() { cancelAnimationFrame(raf); Engine.clear(engine) },
  }
}
