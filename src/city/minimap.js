import { BUILDINGS, EW, NS, PARK, PLACES, route, STAGE } from './plan.js'

const K = 2 // map pixels per metre
const OX = 270
const OZ = 210

export function createMinimap(canvas) {
  const map = document.createElement('canvas')
  map.width = 500 * K
  map.height = 420 * K
  const m = map.getContext('2d')
  m.setTransform(K, 0, 0, K, OX * K, OZ * K)
  m.fillStyle = '#1f6f8c'; m.fillRect(-270, -210, 500, 420)
  m.fillStyle = '#d9ae84'; m.fillRect(-133, -210, 46, 420)
  m.fillStyle = '#5b4f70'; m.fillRect(-87, -210, 320, 420)
  m.fillStyle = '#7d6f92'; BUILDINGS.forEach((b) => m.fillRect(b.x - b.w / 2, b.z - b.d / 2, b.w, b.d))
  m.fillStyle = '#4f8a55'; m.fillRect(PARK.x - 29, PARK.z - 29, 58, 58)
  m.fillStyle = '#efe6f2'
  NS.forEach((x) => m.fillRect(x - 5, -210, 10, 420))
  EW.forEach((z) => m.fillRect(-80, z - 5, 320, 10))
  m.fillStyle = '#c79a78'; m.fillRect(-232, -5, 146, 10)
  m.fillStyle = '#8a3f52'; m.fillRect(STAGE.x - 5, STAGE.z - 8, 10, 16)
  const ctx = canvas.getContext('2d')

  return function draw(sim, yaw) {
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    const w = canvas.clientWidth
    const h = canvas.clientHeight
    if (canvas.width !== Math.round(w * dpr)) { canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr) }
    const { x, z, h: facing } = sim.her
    const zoom = sim.her.car ? 0.85 : 1.15
    const turn = yaw - Math.PI
    const [cx, cy] = [w / 2, h * 0.62]
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    ctx.fillStyle = '#1f6f8c'
    ctx.fillRect(0, 0, w, h)
    ctx.save()
    ctx.translate(cx, cy)
    ctx.scale(zoom, zoom)
    ctx.rotate(turn)
    ctx.translate(-x, -z)
    ctx.drawImage(map, -OX, -OZ, 500, 420)
    const goals = sim.mission && !sim.mission.done ? sim.mission.left : []
    if (goals.length) {
      const to = goals.reduce((a, b) => (Math.hypot(a.x - x, a.z - z) <= Math.hypot(b.x - x, b.z - z) ? a : b))
      ctx.strokeStyle = '#d81b7a'
      ctx.lineWidth = 5
      ctx.lineJoin = 'round'
      ctx.beginPath()
      route({ x, z }, to).forEach((p) => ctx.lineTo(p.x, p.z))
      ctx.stroke()
    }
    ctx.restore()

    // Icons stay upright and stick to the edge when far away.
    const spot = (p, r, fill, edge) => {
      const dx = (p.x - x) * zoom
      const dz = (p.z - z) * zoom
      let px = cx + dx * Math.cos(turn) - dz * Math.sin(turn)
      let py = cy + dx * Math.sin(turn) + dz * Math.cos(turn)
      if (edge) { px = Math.min(w - 9, Math.max(9, px)); py = Math.min(h - 9, Math.max(9, py)) }
      ctx.beginPath(); ctx.arc(px, py, r, 0, 7); ctx.fillStyle = fill; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = '#1b1030'; ctx.stroke()
    }
    PLACES.forEach((p) => spot(p, 5, p.colour, !goals.length))
    goals.forEach((g) => spot(g, 7, g.go ? '#ff4fa0' : '#ffd23f', true))
    ctx.save()
    ctx.translate(cx, cy)
    ctx.rotate(turn + Math.PI - facing)
    ctx.beginPath(); ctx.moveTo(0, -9); ctx.lineTo(7, 8); ctx.lineTo(0, 4); ctx.lineTo(-7, 8); ctx.closePath()
    ctx.fillStyle = '#fff'; ctx.fill(); ctx.strokeStyle = '#1b1030'; ctx.lineWidth = 2; ctx.stroke()
    ctx.restore()
  }
}
