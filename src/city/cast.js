import * as THREE from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { clone } from 'three/addons/utils/SkeletonUtils.js'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'

// The people and the car. Sources and licences: public/assets/city/CREDITS.txt
const BASE = `${import.meta.env.BASE_URL}assets/city/`
export const CAR_SCALE = 1.1
const SEAT = { x: 0, y: 0.27, z: 0.38 } // hips, in car space before scaling
const WHEEL = { x: 0.15, y: 0.71, z: 0.9 } // hands at quarter to three

export async function loadCast(onProgress) {
  const manager = new THREE.LoadingManager()
  manager.onProgress = (_, done, all) => onProgress?.(done / all)
  const gltf = new GLTFLoader(manager)
  const tex = new THREE.TextureLoader(manager)
  const glb = (n) => gltf.loadAsync(`${BASE}${n}.glb`)
  const map = async (n, colour = true) => {
    const t = await tex.loadAsync(`${BASE}${n}.webp`)
    t.flipY = false
    t.anisotropy = 4
    if (colour) t.colorSpace = THREE.SRGBColorSpace
    return t
  }
  const [her, man, woman, car, far, body, bodyN, head, headN, strips, curls, shoes, sweat, rib, ...looks] = await Promise.all([
    glb('her'), glb('man'), glb('woman'), glb('car'), glb('car-far'),
    map('her_body'), map('her_body_n', false), map('her_head'), map('her_head_n', false), map('her_strips'), map('her_curls'), map('her_shoes'), map('her_sweat'), map('her_rib'),
    map('man1'), map('man2'), map('band'), map('woman1'), map('woman2'),
  ])
  const std = (o) => new THREE.MeshStandardMaterial({ roughness: 0.85, envMapIntensity: 0.6, ...o })
  const cut = (m, test) => std({ map: m, alphaTest: test, side: THREE.DoubleSide, roughness: 0.6 })
  // Curl cards are lit as one soft mass, whichever side of a card faces us.
  const hair = new THREE.MeshLambertMaterial({ map: curls, color: new THREE.Color(1.5, 1.4, 1.35), alphaTest: 0.28, side: THREE.DoubleSide })
  hair.onBeforeCompile = (sh) => { sh.fragmentShader = sh.fragmentShader.replace('#include <normal_fragment_begin>', 'vec3 normal = normalize( vNormal );') }
  for (const t of [sweat, rib]) t.wrapS = t.wrapT = THREE.RepeatWrapping
  const herMats = {
    sweat: std({ map: sweat, roughness: 0.95, envMapIntensity: 0.45, side: THREE.DoubleSide }), rib: std({ map: rib, roughness: 0.95, envMapIntensity: 0.45, side: THREE.DoubleSide }),
    f005_body: std({ map: body, normalMap: bodyN }), f005_head: std({ map: head, normalMap: headN, roughness: 0.6, color: new THREE.Color(1.12, 1.1, 1.1) }),
    f005_opacity: cut(strips, 0.3), curls: hair, shoes: std({ map: shoes, roughness: 0.6 }),
    phones: std({ color: '#141418', roughness: 0.3 }), phonesilver: std({ color: '#c9ccd6', metalness: 0.9, roughness: 0.25 }),
  }
  her.scene.traverse((o) => { if (o.isMesh) o.material = herMats[o.material.name] ?? herMats.phones })
  const [man1, man2, band, woman1, woman2] = looks.map((m) => std({ map: m, alphaTest: 0.35, side: THREE.DoubleSide }))
  const CASTING = { man1: [man, man1], man2: [man, man2], band: [man, band], woman1: [woman, woman1], woman2: [woman, woman2] }
  return {
    her: () => createPerson(her),
    person: (look) => createPerson(CASTING[look][0], CASTING[look][1]),
    car, far,
  }
}

const Q = new THREE.Quaternion()
const PQ = new THREE.Quaternion()
const A = new THREE.Vector3()
const B = new THREE.Vector3()
const D = new THREE.Vector3()

function createPerson(source, material) {
  const model = clone(source.scene)
  const root = new THREE.Group()
  root.add(model)
  const bones = {}
  model.traverse((o) => {
    if (o.isBone) bones[o.name.replace('Bip01_', '').replace('Bip01', '')] = o
    if (o.isMesh) { o.castShadow = true; o.frustumCulled = false; if (material) o.material = material }
  })
  const mixer = new THREE.AnimationMixer(model)
  const act = {}
  for (const clip of source.animations) { act[clip.name] = mixer.clipAction(clip); act[clip.name].play().setEffectiveWeight(clip.name === 'idle' ? 1 : 0) }
  act.idle.time = Math.random() * 5
  let last = null
  // Cross-fade towards a mix of clips, then advance.
  function play(t, mix, fade = 9) {
    const dt = last === null ? 0 : Math.min(0.1, Math.max(0, t - last))
    last = t
    for (const n in act) { const w = act[n].getEffectiveWeight(); act[n].setEffectiveWeight(w + ((mix[n] ?? 0) - w) * Math.min(1, dt * fade)) }
    mixer.update(dt)
  }
  // Point a bone at its child along a direction given in her own space.
  function aim(name, child, x, y, z) {
    const b = bones[name]
    b.updateWorldMatrix(true, true)
    A.setFromMatrixPosition(b.matrixWorld)
    B.setFromMatrixPosition(bones[child].matrixWorld).sub(A).normalize()
    D.set(x, y, z).normalize().applyQuaternion(root.getWorldQuaternion(Q))
    Q.setFromUnitVectors(B, D)
    b.parent.getWorldQuaternion(PQ)
    b.quaternion.premultiply(PQ.clone().invert().multiply(Q).multiply(PQ))
  }
  // Two-bone reach: put the hand at a point in her own space, elbow bent out and down.
  function reach(s, x, y, z) {
    const [up, fore, hand] = [bones[`${s}_UpperArm`], bones[`${s}_Forearm`], bones[`${s}_Hand`]]
    root.updateWorldMatrix(true, true)
    const inv = root.matrixWorld.clone().invert()
    const p = (b) => new THREE.Vector3().setFromMatrixPosition(b.matrixWorld).applyMatrix4(inv)
    const [a, e, h] = [p(up), p(fore), p(hand)]
    const [l1, l2] = [a.distanceTo(e), e.distanceTo(h)]
    const goal = new THREE.Vector3(x, y, z)
    const to = goal.clone().sub(a)
    const d = Math.min(l1 + l2 - 0.01, to.length())
    to.normalize()
    const along = (l1 * l1 - l2 * l2 + d * d) / (2 * d)
    const off = Math.sqrt(Math.max(0, l1 * l1 - along * along))
    const pole = new THREE.Vector3(s === 'L' ? 0.75 : -0.75, -1, -0.1)
    pole.addScaledVector(to, -pole.dot(to)).normalize()
    const elbow = to.clone().multiplyScalar(along).addScaledVector(pole, off)
    aim(`${s}_UpperArm`, `${s}_Forearm`, elbow.x, elbow.y, elbow.z)
    const f = goal.clone().sub(a.add(elbow))
    aim(`${s}_Forearm`, `${s}_Hand`, f.x, f.y, f.z)
  }

  return {
    root, bones,
    idle: (t) => play(t, { idle: 1 }),
    wave: (t) => play(t, { wave: 1 }, 4),
    move(t, speed) {
      const go = Math.min(1, speed / 0.9)
      const run = Math.min(1, Math.max(0, (speed - 1.9) / 1))
      act.walk.setEffectiveTimeScale(Math.max(0.6, speed / 1.214))
      act.run.setEffectiveTimeScale(Math.max(0.7, Math.min(1.9, speed / 2.765)))
      play(t, { idle: 1 - go, walk: go * (1 - run), run: go * run })
    },
    air(t) { play(t, { run: 1 }, 14); act.run.time = 0.2 },
    // Seated: reclined back, knees up, both hands on the wheel.
    drive(t, steer) {
      play(t, { idle: 1 }, 30)
      const hips = bones.Pelvis
      model.position.set(0, 0, 0)
      aim('Spine', 'Spine2', 0, 1, -0.13)
      aim('Neck', 'Head', -steer * 0.08, 1, 0.24)
      for (const [s, k] of [['L', 1], ['R', -1]]) {
        aim(`${s}_Thigh`, `${s}_Calf`, k * 0.16, 0.3, 1)
        aim(`${s}_Calf`, `${s}_Foot`, k * 0.02, -0.5, 1)
        aim(`${s}_Foot`, `${s}_Toe0`, 0, 0.35, 1)
      }
      root.updateWorldMatrix(true, true)
      A.setFromMatrixPosition(hips.matrixWorld)
      root.worldToLocal(A)
      model.position.set(SEAT.x * CAR_SCALE - A.x, SEAT.y * CAR_SCALE - A.y, SEAT.z * CAR_SCALE - A.z)
      const turn = steer * 0.9
      for (const [s, k] of [['L', 1], ['R', -1]]) reach(s, k * Math.cos(turn) * WHEEL.x * CAR_SCALE, (WHEEL.y - k * Math.sin(turn) * WHEEL.x) * CAR_SCALE, (WHEEL.z - 0.08) * CAR_SCALE)
    },
    drum(t, off = 0) {
      play(t, { idle: 1 }, 30)
      const b = (t * 2.2 + off) * Math.PI
      const [l, r] = [Math.max(0, Math.sin(b)), Math.max(0, -Math.sin(b))]
      model.position.y = Math.abs(Math.sin(b)) * 0.05
      aim('Spine', 'Spine2', Math.sin(b) * 0.1, 1, 0.06 + Math.sin(b * 2) * 0.05)
      reach('L', 0.46 + l * 0.1, 1.08 + l * 0.3, 0.3)
      reach('R', -0.46 - r * 0.12, 1.08 + r * 0.42, 0.3)
    },
    stand() { model.position.set(0, 0, 0) },
  }
}

// ---- Cars. The one being driven is the detailed model; every other car on
// the map is drawn in a handful of instanced batches.
const TINT = { black: '#121217', chrome: '#c8ccd6', trim: '#15151c', leather: '#e8dcc8', rim: '#aeb4c2', red: '#c22233', tyre: '#17171b', signal: '#ff8a1f' }

const kindOf = (name) => (name.startsWith('Paint') ? 'paint' : name.split('.')[0])

export function createCars(cast, cars, scene) {
  const parts = {}
  cast.far.scene.updateMatrixWorld(true)
  let wheelGeo = []
  const place = {}
  const coloured = (geo, colour) => {
    const g = geo.index ? geo.toNonIndexed() : geo.clone()
    for (const k of Object.keys(g.attributes)) if (!['position', 'normal'].includes(k)) g.deleteAttribute(k)
    const c = new THREE.Color(colour)
    const n = g.attributes.position.count
    const a = new Float32Array(n * 3)
    for (let i = 0; i < n; i++) c.toArray(a, i * 3)
    g.setAttribute('color', new THREE.BufferAttribute(a, 3))
    return g
  }
  cast.far.scene.traverse((o) => {
    if (!o.isMesh) return
    const kind = kindOf(o.material.name)
    let top = o
    while (top.parent && !/^(body|Wheel)/.test(top.name)) top = top.parent
    if (top.name.startsWith('Wheel')) {
      place[top.name.slice(0, 11)] = top.position.clone()
      if (top.name.startsWith('WheelRearL')) wheelGeo.push(coloured(o.geometry, TINT[kind] ?? TINT.black))
      return
    }
    const slot = kind === 'paint' ? 'paint' : kind === 'glass' ? 'glass' : /light/.test(kind) ? 'light' : 'rest'
    ;(parts[slot] ??= []).push(coloured(o.geometry, slot === 'paint' ? '#fff' : kind === 'headlight' ? '#fff3cf' : kind === 'taillight' ? '#ff2036' : TINT[kind] ?? TINT.black))
  })
  const mats = {
    paint: new THREE.MeshStandardMaterial({ metalness: 0.45, roughness: 0.26, envMapIntensity: 1.25 }),
    glass: new THREE.MeshStandardMaterial({ color: '#0a0d16', metalness: 0.6, roughness: 0.08, envMapIntensity: 1.3 }),
    rest: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.5, metalness: 0.3 }),
    light: new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false }),
  }
  const batch = (geos, mat, n, shadow) => { const m = new THREE.InstancedMesh(mergeGeometries(geos), mat, n); m.castShadow = shadow; m.frustumCulled = false; scene.add(m); return m }
  const far = Object.fromEntries(Object.entries(parts).map(([k, g]) => [k, batch(g, mats[k], cars.length, k === 'paint')]))
  const wheels = batch(wheelGeo, mats.rest, cars.length * 4, false)
  wheelGeo = null
  const paint = (c, i) => far.paint.setColorAt(i, new THREE.Color(c.colour))
  cars.forEach(paint)
  // Three body heights keep the streets from looking like one model.
  const SHAPES = [[1, 1, 1], [0.95, 1.17, 1.02], [0.92, 1.1, 0.93]]
  const shape = cars.map((c, i) => (c.hers || c.open ? SHAPES[0] : SHAPES[i % 3]))
  const spots = Object.values(place)

  // Detailed car
  const near = cast.car.scene
  const nearWheels = []
  const own = {
    paint: new THREE.MeshPhysicalMaterial({ metalness: 0.5, roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.06, envMapIntensity: 1.2 }),
    glass: new THREE.MeshStandardMaterial({ color: '#10141f', transparent: true, opacity: 0.34, metalness: 0.2, roughness: 0.05, envMapIntensity: 1.6, depthWrite: false }),
    headlight: new THREE.MeshBasicMaterial({ color: '#fff6dc', toneMapped: false }), taillight: new THREE.MeshBasicMaterial({ color: '#ff2036', toneMapped: false }),
  }
  near.traverse((o) => {
    if (/^Wheel(Front|Rear)[LR]\d*$/.test(o.name)) nearWheels.push(o)
    if (!o.isMesh) return
    const kind = kindOf(o.material.name)
    o.material = own[kind] ??= new THREE.MeshStandardMaterial({ color: TINT[kind] ?? TINT.black, metalness: /chrome|rim/.test(kind) ? 0.9 : 0.1, roughness: /chrome|rim/.test(kind) ? 0.22 : 0.65 })
    o.castShadow = kind !== 'glass'
  })
  const holder = new THREE.Group()
  holder.add(near)
  near.scale.setScalar(CAR_SCALE)
  holder.visible = false
  scene.add(holder)

  const body = new THREE.Object3D()
  const wheel = new THREE.Object3D()
  wheel.rotation.order = 'YXZ'
  body.add(wheel)
  const spin = cars.map(() => 0)
  return function draw(dt, driven, floor) {
    cars.forEach((c, i) => {
      const speed = c.speed ?? c.v ?? 0
      spin[i] = (spin[i] + (speed / (0.385 * CAR_SCALE)) * dt) % (Math.PI * 2)
      const y = (c.y ?? floor(c.x, c.z)) + 0.01
      if (c === driven) {
        holder.position.set(c.x, y, c.z)
        holder.rotation.set(0, c.h, 0)
        // Weight shifts: nose lifts under power, body rolls in a turn.
        near.rotation.z = c.steer * Math.min(1, Math.abs(speed) / 20) * 0.035
        own.paint.color.set(c.colour)
        for (const w of nearWheels) { w.rotation.order = 'YXZ'; w.rotation.x = spin[i]; w.rotation.y = w.name.includes('Front') ? -c.steer * 0.45 : 0 }
      }
      const [sx, sy, sz] = shape[i]
      const k = c === driven ? 0 : CAR_SCALE
      body.position.set(c.x, y, c.z)
      body.rotation.set(0, c.h, 0)
      body.scale.set(sx * k, sy * k, sz * k)
      body.updateMatrix()
      for (const m of Object.values(far)) m.setMatrixAt(i, body.matrix)
      body.scale.setScalar(k)
      body.updateMatrix()
      spots.forEach((p, j) => {
        wheel.position.set(p.x * sx, p.y, p.z * sz)
        wheel.rotation.set(p.x > 0 ? spin[i] : -spin[i], p.x > 0 ? 0 : Math.PI, 0)
        wheel.updateMatrix()
        wheel.matrixWorld.multiplyMatrices(body.matrix, wheel.matrix)
        wheels.setMatrixAt(i * 4 + j, wheel.matrixWorld)
      })
    })
    holder.visible = !!driven
    for (const m of [...Object.values(far), wheels]) m.instanceMatrix.needsUpdate = true
  }
}
