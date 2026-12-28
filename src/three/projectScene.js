import * as THREE from 'three'
import { ACTS, star } from '../avatar/acts.js'
import { CENTRE, drawAvatar, loadAvatar } from '../avatar/rig.js'

// Scroll-driven scene: projects and tech orbit the avatar, a folder pops up
// and swallows them, then hands the projects back in a tidy, clickable layout.
// setProgress(0..1) is the only input, so scrolling back plays it in reverse.
const CARD_RATIO = 900 / 640
const CAM_Z = 12
const FOV = 35
const INK = '#1b2040'

const { min, max, sin, cos, PI } = Math
const seg = (p, a, b) => min(1, max(0, (p - a) / (b - a)))
const smooth = (t) => t * t * (3 - 2 * t)
const outBack = (t) => 1 + 2.4 * (t - 1) ** 3 + 1.4 * (t - 1) ** 2
const outCubic = (t) => 1 - (1 - t) ** 3
const mix = (a, b, t) => a + (b - a) * t

function canvasTexture(w, h, draw) {
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  draw(c.getContext('2d'), c)
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  t.anisotropy = 8
  return t
}

const cutout = (map) => new THREE.MeshBasicMaterial({ map, alphaTest: 0.5, alphaToCoverage: true, side: THREE.DoubleSide, toneMapped: false })

function loadImage(src) {
  return new Promise((resolve) => {
    const img = new Image()
    img.onload = () => resolve(img)
    img.onerror = () => resolve(null)
    img.src = src
  })
}

function cardTexture(project, img) {
  return canvasTexture(900, 640, (c) => {
    c.fillStyle = '#fbfbf8'
    c.beginPath(); c.roundRect(2, 2, 896, 636, 30); c.fill()
    c.save()
    c.beginPath(); c.roundRect(26, 26, 848, 496, 14); c.clip()
    c.fillStyle = '#dbe4f0'
    c.fillRect(26, 26, 848, 496)
    if (img) {
      const s = max(848 / img.width, 496 / img.height)
      c.drawImage(img, 26 + (848 - img.width * s) / 2, 26, img.width * s, img.height * s)
    }
    c.restore()
    c.fillStyle = INK
    c.font = '800 58px Syne, sans-serif'
    c.textBaseline = 'middle'
    c.fillText(project.name, 36, 582)
    if (project.status) {
      c.font = '700 30px Syne, sans-serif'
      const w = c.measureText(project.status).width + 48
      c.fillStyle = '#f2bf4b'
      c.beginPath(); c.roundRect(866 - w, 552, w, 58, 29); c.fill()
      c.fillStyle = INK
      c.fillText(project.status, 866 - w + 24, 583)
    }
  })
}

const PILL = ['#f2bf4b', '#fbfbf8', '#8fb6ea', '#f0957b', '#9ed0b2']
function pillMesh(label, i) {
  const probe = document.createElement('canvas').getContext('2d')
  probe.font = '700 60px Syne, sans-serif'
  const w = Math.ceil(probe.measureText(label).width) + 90
  const tex = canvasTexture(w, 116, (c) => {
    c.fillStyle = PILL[i % PILL.length]
    c.beginPath(); c.roundRect(2, 2, w - 4, 112, 56); c.fill()
    c.fillStyle = INK
    c.font = '700 60px Syne, sans-serif'
    c.textAlign = 'center'
    c.textBaseline = 'middle'
    c.fillText(label, w / 2, 61)
  })
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w / 116, 1), cutout(tex))
  return m
}

function folderPanels() {
  const back = canvasTexture(1000, 800, (c) => {
    const g = c.createLinearGradient(0, 0, 0, 800)
    g.addColorStop(0, '#3f95e8')
    g.addColorStop(1, '#1f68bd')
    c.fillStyle = g
    c.beginPath()
    c.roundRect(4, 4, 420, 200, 46)
    c.roundRect(4, 84, 992, 712, 52)
    c.fill()
    c.beginPath(); c.moveTo(400, 30); c.quadraticCurveTo(440, 84, 500, 84); c.lineTo(400, 84); c.fill()
  })
  const front = canvasTexture(1000, 680, (c) => {
    const g = c.createLinearGradient(0, 0, 0, 680)
    g.addColorStop(0, '#8ccbfa')
    g.addColorStop(0.5, '#62b0f3')
    g.addColorStop(1, '#4597e6')
    c.fillStyle = g
    c.beginPath(); c.roundRect(4, 4, 992, 672, 52); c.fill()
    c.strokeStyle = 'rgba(255,255,255,.65)'
    c.lineWidth = 7
    c.beginPath(); c.moveTo(56, 10); c.lineTo(944, 10); c.stroke()
    star(c, 500, 352, 118, 'rgba(24,92,170,.34)')
    star(c, 500, 344, 118, '#3d8fe0')
  })
  return { back, front }
}

export async function createProjectScene(canvas, { projects, tech }) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' })
  renderer.setPixelRatio(min(window.devicePixelRatio || 1, 1.5))
  const scene = new THREE.Scene()
  const camera = new THREE.PerspectiveCamera(FOV, 1, 0.1, 60)
  camera.position.z = CAM_Z

  await Promise.all([document.fonts.load('800 58px Syne'), document.fonts.load('700 58px Syne'), loadAvatar()])
  const images = await Promise.all(projects.map((p) => loadImage(p.image)))

  const cards = projects.map((p, i) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1 / CARD_RATIO), cutout(cardTexture(p, images[i])))
    m.userData = { id: p.id, lift: 0 }
    scene.add(m)
    return m
  })
  const pills = tech.map((label, i) => {
    const m = pillMesh(label, i)
    scene.add(m)
    return m
  })

  const folder = new THREE.Group()
  const { back, front } = folderPanels()
  const backMesh = new THREE.Mesh(new THREE.PlaneGeometry(4, 3.2), cutout(back))
  backMesh.position.set(0, 1.6, -0.25)
  const flap = new THREE.Group()
  const frontMesh = new THREE.Mesh(new THREE.PlaneGeometry(4, 2.72), cutout(front))
  frontMesh.position.y = 1.36
  flap.position.z = 0.25
  flap.add(frontMesh)
  folder.add(backMesh, flap)
  scene.add(folder)

  // Avatar: the shared rig drawn to a texture.
  const AV = { w: 860, h: 640, k: 0.6 }
  const avCanvas = document.createElement('canvas')
  avCanvas.width = AV.w * AV.k
  avCanvas.height = AV.h * AV.k
  const avCtx = avCanvas.getContext('2d')
  const avTex = new THREE.CanvasTexture(avCanvas)
  avTex.colorSpace = THREE.SRGBColorSpace
  avTex.generateMipmaps = false
  avTex.minFilter = THREE.LinearFilter
  const avatar = new THREE.Mesh(new THREE.PlaneGeometry(AV.w / AV.h, 1), cutout(avTex))
  scene.add(avatar)
  function paintAvatar(act, t, rise) {
    avCtx.setTransform(1, 0, 0, 1, 0, 0)
    avCtx.clearRect(0, 0, avCanvas.width, avCanvas.height)
    avCtx.setTransform(AV.k, 0, 0, AV.k, avCanvas.width / 2 - CENTRE * AV.k, avCanvas.height - 470 * AV.k + (1 - rise) * 520 * AV.k)
    drawAvatar(avCtx, ACTS[act](t).pose)
    avTex.needsUpdate = true
  }

  let W = 1, H = 1, unit = 1 // world size of the screen at z = 0, world units per px
  let rects = {}
  let corner = { x: 0, y: 0, w: 150 }
  let progress = 0
  let shown = 0
  let hovered = null
  const pointer = { x: 0, y: 0 }

  function resize(width, height, layout) {
    renderer.setSize(width, height, false)
    camera.aspect = width / height
    camera.updateProjectionMatrix()
    H = 2 * CAM_Z * Math.tan((FOV * PI) / 360)
    W = H * camera.aspect
    unit = H / height
    rects = layout.rects
    corner = layout.corner
  }
  const worldX = (px) => px * unit - W / 2
  const worldY = (py) => H / 2 - py * unit

  let frame = 0
  function render(now) {
    frame++
    const t = now / 1000
    shown += (progress - shown) * 0.12
    if (Math.abs(progress - shown) < 0.0002) shown = progress
    const p = shown
    const narrow = W < 6
    const R = narrow ? W * 0.4 : min(W * 0.33, 4.1)
    const ringCard = narrow ? W * 0.36 : min(2.15, W * 0.17)
    const midY = narrow ? -0.2 : -0.45
    const spin = t * 0.16 + p * 7

    // Folder
    const pop = seg(p, 0.29, 0.36)
    const home = smooth(seg(p, 0.66, 0.78))
    const fs = (narrow ? W * 0.17 : 0.92) * outBack(pop) * (pop > 0 ? 1 : 0)
    const cornerScale = (corner.w * unit) / 4
    const fScale = max(0.0001, mix(fs, cornerScale, home))
    const fx = mix(0, worldX(corner.x), home)
    const fy = mix(midY - (narrow ? 1 : 1.6), worldY(corner.y), home)
    const gulp = seg(p, 0.5, 0.59)
    folder.visible = pop > 0
    folder.position.set(fx, fy + sin(t * 1.4) * 0.03 * (1 - home), 0)
    folder.rotation.z = sin(gulp * PI * 6) * 0.07 * sin(gulp * PI)
    folder.scale.set(fScale * (1 + sin(gulp * PI * 6) * 0.03), fScale * (1 - sin(gulp * PI * 6) * 0.04), fScale)
    const open = smooth(seg(p, 0.33, 0.38)) * (1 - smooth(seg(p, 0.51, 0.54))) + smooth(seg(p, 0.58, 0.61))
    flap.rotation.x = 0.06 + open * 0.62

    const mouthY = fy + 3.2 * fScale
    const travel = (i, a, b) => smooth(seg(p, a + i * 0.011, b + i * 0.011))

    // Path into (k: 0 → 1) the folder: rise above the mouth, then drop inside.
    function intoFolder(m, x, y, z, s, k, tuck) {
      const over = min(1, k / 0.72)
      const drop = max(0, (k - 0.72) / 0.28)
      m.position.set(mix(x, fx, over), mix(y, mouthY + 0.9 * fScale, over) + sin(over * PI) * 0.7 - drop * 2.6 * fScale, mix(z, 0, over))
      m.scale.setScalar(max(0.0001, mix(s, tuck, over)))
      m.visible = k < 0.995
    }

    cards.forEach((m, i) => {
      const a = (i / cards.length) * PI * 2 + spin
      const inK = travel(i, 0.36, 0.46)
      const outK = seg(p, 0.6 + i * 0.013, 0.74 + i * 0.013)
      const tuck = 1.5 * fScale
      const r = rects[m.userData.id]
      if (outK <= 0) {
        intoFolder(m, sin(a) * R, midY - cos(a) * R * 0.34 + sin(t + i) * 0.05, cos(a) * R, ringCard, inK, tuck)
        m.rotation.set(0, sin(a) * 0.55 * (1 - inK), sin(i * 2.1) * 0.05 + inK * (i % 2 ? 0.5 : -0.5) * sin(inK * PI))
      } else {
        m.visible = true
        const up = min(1, outK / 0.3)
        const fly = outCubic(max(0, (outK - 0.3) / 0.7))
        const hot = hovered === m.userData.id
        m.userData.lift += ((hot ? 1 : 0) - m.userData.lift) * 0.16
        const lift = m.userData.lift
        const tx = worldX(r.x + r.w / 2)
        const ty = worldY(r.y + r.h / 2)
        m.position.set(mix(fx, tx, fly), mix(mix(mouthY - 1.6 * fScale, mouthY + 1.1 * fScale, up), ty, fly) + sin(fly * PI) * 0.9, sin(fly * PI) * 1.6 + lift * 0.45)
        m.scale.setScalar(mix(tuck, r.w * unit, fly) * (1 + lift * 0.015))
        m.rotation.set(-pointer.y * 0.16 * lift, pointer.x * 0.2 * lift + sin(fly * PI) * 0.7, sin(fly * PI) * (i % 2 ? 0.35 : -0.35))
      }
    })

    pills.forEach((m, i) => {
      const a = (i / pills.length) * PI * 2 - spin * 0.8
      const k = travel(i * 0.5, 0.34, 0.43)
      const r = R * (narrow ? 1.02 : 1.16)
      const s = narrow ? 0.17 : 0.3
      intoFolder(m, sin(a) * r, midY + 0.55 + cos(a) * r * 0.3, cos(a) * r * 0.92, s, k, 0.2 * fScale)
      m.rotation.set(0, 0, 0)
    })

    // Avatar: centre of the ring, ducks away, then peeks from behind the folder.
    const duck = smooth(seg(p, 0.25, 0.3))
    const peek = outBack(seg(p, 0.79, 0.85))
    const early = p < 0.4
    avatar.visible = early ? duck < 1 : peek > 0
    if (avatar.visible) {
      const h = early ? (narrow ? W * 0.62 : 3.9) : cornerScale * 3.9
      avatar.scale.setScalar(h)
      if (early) avatar.position.set(0, midY + h * 0.18, 0)
      else avatar.position.set(fx, fy + 2.7 * cornerScale + h / 2, -0.3)
      if (frame % 2) paintAvatar(early ? 'present' : 'wave', t, early ? 1 - duck : max(0, peek))
    }

    renderer.render(scene, camera)
  }

  return {
    resize,
    render,
    setProgress: (p) => { progress = p },
    setHover: (id) => { hovered = id },
    setPointer: (x, y) => { pointer.x = x; pointer.y = y },
    dispose() {
      scene.traverse((o) => {
        o.geometry?.dispose()
        o.material?.map?.dispose()
        o.material?.dispose()
      })
      renderer.dispose()
    },
  }
}
