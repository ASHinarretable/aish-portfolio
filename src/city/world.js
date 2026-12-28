import * as THREE from 'three'
import { createCars } from './cast.js'
import { Batch, createDhol, lambert, palmGeometry } from './models.js'
import { BLOCK, BUILDINGS, COLS, EW, groundY, insideBuilding, LAMPS, LIGHTHOUSE, NS, PALMS, PARK, PIER, PLACES, rand, ROWS, route, STAGE, WHEEL } from './plan.js'

const { sin, cos, abs, min, max, PI, floor } = Math
const V = (x, y, z) => new THREE.Vector3(x, y, z)
const SUNSET = { sun: V(-0.94, 0.27, -0.2).normalize(), light: '#ffcf9e', power: 2.9, sky: '#ffd3d6', ground: '#8f7aa8', fill: 1.9, fog: '#f0a594' }
const NIGHT = { light: '#8f9cff', power: 0.75, sky: '#8f7fe6', ground: '#4a3470', fill: 2.3, fog: '#2a1a4a' }

const NOISE = `
float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){return noise(p)*.5+noise(p*2.1)*.27+noise(p*4.3)*.15+noise(p*9.)*.08;}
vec3 skyColour(vec3 d,vec3 sun,float night){
  float h=max(d.y,0.);
  float west=pow(max(dot(normalize(d.xz),normalize(sun.xz))*.5+.5,0.),2.);
  vec3 low=mix(vec3(.86,.36,.44),vec3(1.,.5,.2),west);
  vec3 day=mix(low,vec3(.78,.27,.47),smoothstep(0.,.22,h));
  day=mix(day,vec3(.27,.16,.45),smoothstep(.15,.7,h));
  vec3 dark=mix(vec3(.2,.07,.27),vec3(.018,.014,.07),smoothstep(0.,.5,h));
  dark+=vec3(.25,.07,.1)*west*exp(-h*9.);
  return mix(day,dark,night);
}`

function canvasTexture(w, h, paint) {
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  paint(c.getContext('2d'), w, h)
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  t.anisotropy = 4
  return t
}
const glowMap = () => canvasTexture(64, 64, (x) => { const g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.25, 'rgba(255,255,255,.42)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64) })

function facade(kind) {
  const cell = 64
  const draw = (lit) => (x) => {
    x.fillStyle = lit ? '#000' : '#fff'
    x.fillRect(0, 0, 256, 256)
    for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) {
      const n = i * 4 + j + (kind === 'glass' ? 50 : kind === 'deco' ? 90 : 0)
      const on = rand(n * 3.3) > (kind === 'glass' ? 0.4 : 0.5)
      const [a, b, w, h] = kind === 'deco' ? [i * cell + 4, j * cell + 19, 56, 27] : kind === 'glass' ? [i * cell + 3, j * cell + 5, 58, 54] : [i * cell + 15, j * cell + 13, 34, 39]
      if (lit) {
        if (!on) continue
        x.fillStyle = ['#ffcf87', '#ffb765', '#ffe3b0', '#9fd4ff'][floor(rand(n) * 4)]
        x.globalAlpha = 0.55 + rand(n + 5) * 0.45
        x.fillRect(a, b, w, h)
        x.globalAlpha = 1
        x.fillStyle = 'rgba(0,0,0,.55)'
        x.fillRect(a + w / 2 - 1.5, b, 3, h)
      } else {
        x.fillStyle = kind === 'glass' ? '#4c5b80' : '#3d3f5c'
        x.fillRect(a, b, w, h)
        const g = x.createLinearGradient(0, b, 0, b + h)
        g.addColorStop(0, 'rgba(255,196,170,.6)'); g.addColorStop(1, 'rgba(255,196,170,.05)')
        x.fillStyle = g; x.fillRect(a, b, w, h)
        x.fillStyle = 'rgba(255,255,255,.8)'; x.fillRect(a + w / 2 - 1.5, b, 3, h)
        if (kind === 'deco') { x.fillStyle = 'rgba(0,0,0,.16)'; x.fillRect(i * cell, b + h + 5, cell, 4) }
        if (kind === 'town') { x.fillStyle = 'rgba(0,0,0,.2)'; x.fillRect(a - 4, b + h, w + 8, 5) }
      }
    }
  }
  const pair = [canvasTexture(256, 256, draw(false)), canvasTexture(256, 256, draw(true))]
  pair.forEach((t) => { t.wrapS = t.wrapT = THREE.RepeatWrapping })
  return pair
}

// Walls only, with windows sized in metres and a darker foot for depth.
function wallsOf(list) {
  const pos = []; const nor = []; const uv = []; const col = []
  const c = new THREE.Color()
  for (const b of list) {
    c.set(b.tint)
    const [x0, x1, z0, z1] = [b.x - b.w / 2, b.x + b.w / 2, b.z - b.d / 2, b.z + b.d / 2]
    const off = floor(rand(b.seed + 3) * 4) / 4
    for (const [ax, az, bx, bz, nx, nz, len] of [[x0, z1, x1, z1, 0, 1, b.w], [x1, z0, x0, z0, 0, -1, b.w], [x0, z0, x0, z1, -1, 0, b.d], [x1, z1, x1, z0, 1, 0, b.d]]) {
      const u = max(1, Math.round(len / 3.4)) / 4
      const v = b.h / 3.4 / 4
      for (const [x, y, z, s, t] of [[ax, 0, az, 0, 0], [bx, 0, bz, u, 0], [bx, b.h, bz, u, v], [ax, 0, az, 0, 0], [bx, b.h, bz, u, v], [ax, b.h, az, 0, v]]) {
        pos.push(x, y, z); nor.push(nx, 0, nz); uv.push(s + off, t + off)
        const k = y ? 1 : 0.62
        col.push(c.r * k, c.g * k, c.b * k)
      }
    }
  }
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3))
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2))
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3))
  return g
}

function neonSign(text, colour, height) {
  let ratio = 1
  const map = canvasTexture(1024, 192, (x, w, h) => {
    x.font = '800 118px Syne, sans-serif'
    const tw = min(w - 80, x.measureText(text).width)
    ratio = (tw + 80) / h
    const left = (w - tw - 80) / 2
    x.fillStyle = '#150d24'; x.beginPath(); x.roundRect(left + 4, 6, tw + 72, h - 12, 26); x.fill()
    x.strokeStyle = colour; x.lineWidth = 7; x.shadowColor = colour; x.shadowBlur = 16; x.stroke()
    x.textAlign = 'center'; x.textBaseline = 'middle'
    x.fillStyle = colour; x.shadowBlur = 26; x.fillText(text, w / 2, h / 2 + 4, w - 80)
    x.shadowBlur = 0; x.fillStyle = 'rgba(255,255,255,.72)'; x.fillText(text, w / 2, h / 2 + 4, w - 80)
  })
  map.repeat.x = (ratio * 192) / 1024
  map.offset.x = (1 - map.repeat.x) / 2
  return new THREE.Mesh(new THREE.PlaneGeometry(ratio * height, height), new THREE.MeshBasicMaterial({ map, transparent: true, toneMapped: false }))
}

// Fine grain and paving joints from world position, so nothing looks like flat plastic.
function grit(mat, { amount, scale, tiles = 0 }) {
  mat.onBeforeCompile = (sh) => {
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vGrit;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvGrit=(modelMatrix*vec4(position,1.)).xyz;')
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vGrit;${NOISE.slice(0, NOISE.indexOf('vec3 skyColour'))}`)
      .replace('#include <color_fragment>', `#include <color_fragment>
        float gN=fbm(vGrit.xz*${scale.toFixed(2)})*.6+noise(vGrit.xz*${(scale * 14).toFixed(2)})*.4;float gB=noise(vGrit.xz*.09);
        diffuseColor.rgb*=1.+(gN-.5)*${amount.toFixed(2)}+(gB-.5)*${(amount * 0.6).toFixed(2)};
        ${tiles ? `vec2 gT=abs(fract(vGrit.xz/${tiles.toFixed(1)})-.5);float gF=1.-smoothstep(30.,70.,length(vGrit-cameraPosition));diffuseColor.rgb*=1.-smoothstep(.482,.495,max(gT.x,gT.y))*.28*gF*step(vGrit.y,.4);` : ''}`)
  }
  return mat
}

export function createWorld(canvas, sim, cast, { lite }) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: !lite, powerPreference: 'high-performance' })
  renderer.toneMapping = THREE.ACESFilmicToneMapping
  renderer.toneMappingExposure = 1.02
  renderer.shadowMap.enabled = !lite
  let ratio = min(window.devicePixelRatio || 1, lite ? 1.25 : 1.5)
  const scene = new THREE.Scene()
  scene.fog = new THREE.Fog(SUNSET.fog, 90, 640)
  const camera = new THREE.PerspectiveCamera(62, 1, 0.2, 900)
  const uniforms = { uTime: { value: 0 }, uNight: { value: 0 }, uSun: { value: SUNSET.sun }, uFog: { value: scene.fog.color } }

  // ---- Light
  const fill = new THREE.HemisphereLight(SUNSET.sky, SUNSET.ground, SUNSET.fill)
  const sun = new THREE.DirectionalLight(SUNSET.light, SUNSET.power)
  sun.castShadow = !lite
  sun.shadow.mapSize.set(1536, 1536)
  Object.assign(sun.shadow.camera, { left: -48, right: 48, top: 48, bottom: -48, near: 1, far: 260 })
  sun.shadow.bias = -0.0006
  sun.shadow.normalBias = 0.05
  scene.add(fill, sun, sun.target)

  // ---- Sky and sea
  const sky = new THREE.Mesh(new THREE.SphereGeometry(700, 32, 20), new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false, uniforms,
    vertexShader: 'varying vec3 vDir;void main(){vDir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `varying vec3 vDir;uniform vec3 uSun;uniform float uNight,uTime;${NOISE}
    void main(){vec3 d=normalize(vDir);vec3 c=skyColour(d,uSun,uNight);
      vec3 s=normalize(vec3(uSun.x,uSun.y-uNight*.5,uSun.z));float a=dot(d,s);
      c+=vec3(1.,.5,.18)*(pow(max(a,0.),24.)*.55+pow(max(a,0.),220.)*.8)*(1.-uNight*.9);
      c=mix(c,vec3(3.4,2.3,1.1),smoothstep(.9966,.9974,a)*(1.-uNight));
      vec2 p=d.xz/(d.y+.13)*1.1;float cl=smoothstep(.47,.78,fbm(vec2(p.x*.55+uTime*.006,p.y*1.5)))*smoothstep(.015,.16,d.y);
      vec3 lit=mix(vec3(1.05,.45,.42),vec3(1.5,.85,.42),pow(max(a,0.),4.));c=mix(c,mix(lit,vec3(.16,.09,.26),uNight),cl*.62);
      vec2 g=floor(d.xz/(d.y+.35)*150.);c+=step(.9965,hash(g))*uNight*(1.-cl)*smoothstep(.05,.3,d.y)*(.5+.5*sin(uTime*2.+hash(g+3.)*40.));
      gl_FragColor=vec4(c,1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`,
  }))
  sky.renderOrder = -1
  scene.add(sky)

  // Reflections for skin, paint and glass come from the same sky.
  const pmrem = new THREE.PMREMGenerator(renderer)
  const envs = [0, 1].map((n) => {
    const room = new THREE.Scene()
    const dome = sky.clone()
    dome.material = sky.material.clone()
    dome.material.uniforms = { uTime: { value: 0 }, uSun: { value: SUNSET.sun }, uNight: { value: n } }
    const floorDisc = new THREE.Mesh(new THREE.CircleGeometry(690, 24).rotateX(-PI / 2), new THREE.MeshBasicMaterial({ color: n ? '#1a1230' : '#7d5a62' }))
    floorDisc.position.y = -3
    room.add(dome, floorDisc)
    const t = pmrem.fromScene(room, 0.02, 1, 900).texture
    dome.material.dispose(); floorDisc.material.dispose(); floorDisc.geometry.dispose()
    return t
  })
  pmrem.dispose()
  scene.environment = envs[0]

  const sea = new THREE.Mesh(new THREE.PlaneGeometry(1100, 1400), new THREE.ShaderMaterial({
    uniforms,
    vertexShader: 'varying vec3 vP;void main(){vec4 w=modelMatrix*vec4(position,1.);vP=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}',
    fragmentShader: `varying vec3 vP;uniform vec3 uSun,uFog;uniform float uNight,uTime;${NOISE}
    void main(){vec3 v=normalize(vP-cameraPosition);float dist=length(vP-cameraPosition);
      vec2 q=vP.xz*.32;float e=.35;vec2 f1=vec2(uTime*.5,uTime*.2),f2=vec2(-uTime*.35,uTime*.45);
      float a=noise(q+f1)+noise(q*2.3+f2)*.5;float b=noise(q+vec2(e,0)+f1)+noise((q+vec2(e,0))*2.3+f2)*.5;float c0=noise(q+vec2(0,e)+f1)+noise((q+vec2(0,e))*2.3+f2)*.5;
      float calm=1./(1.+dist*.012);vec3 n=normalize(vec3((a-b)*.55*calm,1.,(a-c0)*.55*calm));
      vec3 r=reflect(v,n);r.y=abs(r.y);float fr=.12+.88*pow(1.-max(dot(-v,n),0.),4.);
      vec3 deep=mix(vec3(.03,.2,.3),vec3(.01,.02,.08),uNight);vec3 c=mix(deep,skyColour(r,uSun,uNight),fr);
      c+=vec3(2.2,1.1,.45)*pow(max(dot(r,uSun),0.),160.)*(1.-uNight);
      float shore=smoothstep(-146.,-131.,vP.x+sin(vP.z*.12)*1.5+sin(uTime*.7+vP.z*.03)*2.);c=mix(c,vec3(.95,.8,.78)*mix(1.,.3,uNight),shore*smoothstep(.35,.7,noise(vP.xz*.6+uTime*.3))*.75);
      c=mix(c,uFog,smoothstep(160.,520.,dist)*.55);gl_FragColor=vec4(c,1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`,
  }))
  sea.rotation.x = -PI / 2
  sea.position.set(-560, -0.75, 0)
  scene.add(sea)

  // ---- Ground
  const flat = lambert()
  const road = new THREE.Mesh(new THREE.PlaneGeometry(400, 520), grit(new THREE.MeshPhongMaterial({ color: '#474250', specular: '#7a4636', shininess: 22 }), { amount: 0.55, scale: 0.7 }))
  road.rotation.x = -PI / 2
  road.position.set(113, 0, 0)
  road.receiveShadow = true
  const sandGeo = new THREE.PlaneGeometry(75, 520, 30, 40)
  const sp = sandGeo.attributes.position
  for (let i = 0; i < sp.count; i++) { const wx = sp.getX(i) - 124.5; sp.setZ(i, wx < -126 ? -(((-126 - wx) / 16) ** 1.3) * 1.3 : rand(i) * 0.05 - 0.03) }
  sandGeo.computeVertexNormals()
  const sand = new THREE.Mesh(sandGeo, grit(new THREE.MeshLambertMaterial({ color: '#e9bd93' }), { amount: 0.32, scale: 0.9 }))
  sand.rotation.x = -PI / 2
  sand.position.set(-124.5, -0.02, 0)
  sand.receiveShadow = true
  scene.add(road, sand)

  const pave = new Batch()
  for (const cx of COLS) for (const cz of ROWS) {
    const park = cx === PARK.x && cz === PARK.z
    pave.box(BLOCK * 2, 0.3, BLOCK * 2, '#b59aa2', [cx, 0, cz])
    pave.box(park ? 58 : 60, 0.02, park ? 58 : 60, park ? '#4f8a55' : '#98808e', [cx, 0.155, cz])
    if (park) pave.box(3, 0.02, 58, '#d9b795', [cx, 0.17, cz]).box(58, 0.02, 3, '#d9b795', [cx, 0.17, cz])
  }
  pave.box(7, 0.3, 520, '#d8b3a8', [-90.5, 0, 0])
  pave.box(110, 0.3, PIER.half * 2 + 1, '#a8765a', [-176, 0, 0])
  for (let x = -230; x < -122; x += 2.2) pave.box(0.08, 0.02, PIER.half * 2, '#7d5442', [x, 0.16, 0])
  for (const s of [-1, 1]) { pave.box(108, 0.08, 0.08, '#f3e7da', [-175, 1.1, s * (PIER.half + 0.2)]); for (let x = -228; x < -121; x += 4) pave.box(0.1, 1, 0.1, '#f3e7da', [x, 0.6, s * (PIER.half + 0.2)]).box(0.4, 5, 0.4, '#6d4a3c', [x, -2.5, s * PIER.half]) }
  const paint = '#f0dccb'
  for (const x of NS) for (let z = -236; z < 236; z += 7) if (!EW.some((e) => abs(z - e) < 13)) pave.box(0.18, 0.02, 3, '#ffd27a', [x, 0.012, z])
  for (const z of EW) for (let x = -66; x < 236; x += 7) if (!NS.some((e) => abs(x - e) < 13)) pave.box(3, 0.02, 0.18, '#ffd27a', [x, 0.012, z])
  for (const x of NS) for (const z of EW) for (let k = -5.4; k <= 5.5; k += 1.55) {
    for (const s of [-1, 1]) pave.box(0.75, 0.02, 2.4, paint, [x + k, 0.012, z + s * 9.4])
    pave.box(2.4, 0.02, 0.75, paint, [x + 9.4, 0.012, z + k])
    if (x > -80) pave.box(2.4, 0.02, 0.75, paint, [x - 9.4, 0.012, z + k])
  }
  const paving = pave.mesh(grit(lambert(), { amount: 0.3, scale: 0.8, tiles: 1.5 }))
  paving.receiveShadow = true
  scene.add(paving)

  // ---- Buildings
  const wallMats = []
  for (const kind of ['deco', 'town', 'glass']) {
    const [map, emissiveMap] = facade(kind)
    const mat = new THREE.MeshLambertMaterial({ map, emissiveMap, emissive: '#fff', vertexColors: true })
    wallMats.push(mat)
    const m = new THREE.Mesh(wallsOf(BUILDINGS.filter((b) => b.kind === kind)), mat)
    m.castShadow = m.receiveShadow = true
    scene.add(m)
  }
  const solid = new Batch()
  const neon = new Batch()
  const NEON = ['#ff4fa0', '#45e0ff', '#ffb347', '#9d7bff', '#53ffb8']
  for (const b of BUILDINGS) {
    const roof = new THREE.Color(b.tint).multiplyScalar(0.72)
    solid.box(b.w + 0.5, 0.7, b.d + 0.5, roof, [b.x, b.h + 0.3, b.z])
    solid.box(5, 2.2, 4, '#8d7a8a', [b.x + 4, b.h + 1.7, b.z])
    if (rand(b.seed + 8) > 0.5) solid.add(new THREE.CylinderGeometry(1.4, 1.4, 2.4, 10), '#6d5a66', [b.x - 6, b.h + 2.4, b.z + 3])
    const face = b.west ? -1 : 1
    const fx = b.x + face * (b.w / 2)
    const tube = b.place ? b.place.colour : NEON[floor(rand(b.seed + 2) * 5)]
    solid.box(1.6, 0.25, b.d * 0.8, b.place ? '#2b2036' : ['#e8503a', '#2fb7a8', '#f3efe4', '#ffb52e'][floor(rand(b.seed) * 4)], [fx + face * 0.8, 3.3, b.z])
    neon.box(0.1, 2.3, b.d * 0.62, '#c98f55', [fx + face * 0.04, 1.5, b.z])
    solid.box(0.14, 2.5, 0.25, '#2b2036', [fx + face * 0.06, 1.5, b.z]).box(0.14, 2.5, 0.2, '#2b2036', [fx + face * 0.06, 1.5, b.z - 3]).box(0.14, 2.5, 0.2, '#2b2036', [fx + face * 0.06, 1.5, b.z + 3])
    if (b.kind === 'deco') {
      const fin = new THREE.Color(b.tint).lerp(new THREE.Color('#fff'), 0.45)
      solid.box(1.1, b.h + 3.6, 2.6, fin, [fx + face * 0.35, (b.h + 3.6) / 2, b.z])
      for (const s of [-1, 1]) neon.box(0.12, b.h + 3, 0.12, tube, [fx + face * 0.95, (b.h + 3) / 2 + 2, b.z + s * 1.2])
      for (let y = 5.6; y < b.h; y += 6.8) neon.box(0.1, 0.1, b.d - 1, tube, [fx + face * 0.12, y, b.z])
    } else if (rand(b.seed + 6) > 0.45 || b.place) neon.box(0.12, 0.16, b.d, tube, [fx + face * 0.3, b.h + 0.5, b.z]).box(b.w, 0.16, 0.12, tube, [b.x, b.h + 0.5, b.z + b.d / 2 + 0.3])
    if (b.h > 60) { solid.add(new THREE.CylinderGeometry(0.12, 0.3, 14, 6), '#5d5068', [b.x, b.h + 7.5, b.z]); neon.box(0.5, 0.5, 0.5, '#ff3355', [b.x, b.h + 14.6, b.z]) }
  }

  // ---- Beach: parasols, lifeguard hut, stage, wheel, lighthouse
  for (let i = 0; i < 34; i++) {
    const z = -165 + i * 10 + rand(i) * 5
    const x = -106 - rand(i + 50) * 16
    if (abs(z) < 12 || abs(z - WHEEL.z) < 20 || abs(z - STAGE.z) < 16) continue
    const c = ['#ff5f7f', '#ffd23f', '#35c4b5', '#f7f0e6', '#ff8a3d'][i % 5]
    solid.add(new THREE.CylinderGeometry(0.05, 0.05, 2.4, 5), '#f3e7da', [x, 1.2, z]).add(new THREE.ConeGeometry(1.7, 0.7, 10), c, [x, 2.5, z], [0.12, 0, 0.1])
    solid.box(0.9, 0.04, 2, ['#f7f0e6', '#7fb6e8', '#ff9fb0'][i % 3], [x + 1.3, 0.05, z + 0.6], [0, rand(i) * 0.6, 0])
  }
  for (const z of [-120, 110]) {
    solid.box(3, 2, 3, '#ff8fa5', [-116, 3.2, z]).box(3.8, 0.25, 3.8, '#fff1d8', [-116, 4.4, z], [0, 0, 0.12]).box(4, 0.2, 4.4, '#fff1d8', [-116, 2.1, z])
    for (const a of [-1.5, 1.5]) for (const b of [-1.5, 1.5]) solid.box(0.2, 2.2, 0.2, '#fff1d8', [-116 + a, 1, z + b])
  }
  solid.box(10, 1.2, 16, '#5a3040', [STAGE.x - 1, 0.6, STAGE.z]).box(0.5, 7.5, 16, '#3a1f3d', [STAGE.x - 5.6, 4.4, STAGE.z])
  for (const s of [-1, 1]) solid.box(0.4, 7.5, 0.4, '#d9b45c', [STAGE.x + 3.6, 4.4, STAGE.z + s * 7.6]).box(2, 3.2, 2, '#1b1524', [STAGE.x + 2.6, 2.8, STAGE.z + s * 9.4])
  solid.box(9.6, 0.35, 16, '#d9b45c', [STAGE.x - 1, 8.2, STAGE.z])
  for (let i = 0; i <= 44; i++) { const t = i / 44; solid.add(new THREE.IcosahedronGeometry(0.2, 0), i % 2 ? '#ff8a1f' : '#ffc531', [STAGE.x + 3.75, 7.9 - abs(sin(t * PI * 4)) * 1, STAGE.z - 7.6 + t * 15.2]) }
  for (let i = 0; i < 12; i++) { const a = (i / 12) * PI * 2; neon.add(new THREE.SphereGeometry(0.16, 8, 6), i % 2 ? '#ffd23f' : '#ff4fa0', [STAGE.x - 5.2, 4.9 + sin(a) * 2.4, STAGE.z + cos(a) * 2.4]) }
  for (const r of [0.7, 1.6]) neon.add(new THREE.TorusGeometry(r, 0.07, 6, 30), '#ff8a1f', [STAGE.x - 5.2, 4.9, STAGE.z], [0, PI / 2, 0])
  for (let i = 0; i < 9; i++) { const y = 2 + i * 3; solid.add(new THREE.CylinderGeometry(3 - i * 0.16, 3.16 - i * 0.16, 3, 18), i % 2 ? '#e8503a' : '#fbf3ea', [LIGHTHOUSE.x, y, 0]) }
  solid.add(new THREE.CylinderGeometry(7.5, 7.5, 5, 20), '#a8765a', [LIGHTHOUSE.x, -2.35, 0]).add(new THREE.CylinderGeometry(2.6, 2.6, 0.4, 18), '#2b2036', [LIGHTHOUSE.x, 27.7, 0]).add(new THREE.ConeGeometry(2, 2, 18), '#e8503a', [LIGHTHOUSE.x, 32, 0])
  neon.add(new THREE.CylinderGeometry(1.3, 1.3, 2.8, 14), '#fff1b8', [LIGHTHOUSE.x, 29.4, 0])
  for (const s of [-1, 1]) for (const f of [-1, 1]) solid.box(0.5, WHEEL.r + 5, 0.5, '#fbf3ea', [WHEEL.x + s * 1.8, (WHEEL.r + 3) / 2, WHEEL.z + f * 4], [f * 0.42, 0, 0])
  const props = solid.mesh(flat)
  props.castShadow = props.receiveShadow = true
  const neonMat = new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false })
  scene.add(props, neon.mesh(neonMat))

  const wheel = new THREE.Group()
  const spokes = new Batch()
  const bulbs = new Batch()
  for (const x of [-1.2, 1.2]) bulbs.add(new THREE.TorusGeometry(WHEEL.r, 0.16, 6, 60), x > 0 ? '#ff4fa0' : '#45e0ff', [x, 0, 0], [0, PI / 2, 0])
  for (let i = 0; i < 14; i++) {
    const a = (i / 14) * PI * 2
    spokes.box(0.14, WHEEL.r, 0.14, '#fbf3ea', [0, cos(a) * WHEEL.r / 2, sin(a) * WHEEL.r / 2], [a, 0, 0])
    spokes.add(new THREE.SphereGeometry(1.25, 10, 8), ['#ff5f7f', '#ffd23f', '#35c4b5'][i % 3], [0, cos(a) * WHEEL.r, sin(a) * WHEEL.r])
    bulbs.add(new THREE.IcosahedronGeometry(0.3, 0), '#ffe9a8', [1.4, cos(a) * WHEEL.r * 0.55, sin(a) * WHEEL.r * 0.55])
  }
  wheel.add(spokes.mesh(flat), bulbs.mesh(neonMat))
  wheel.position.set(WHEEL.x, WHEEL.r + 4, WHEEL.z)
  scene.add(wheel)

  // ---- Repeated things
  const many = (geo, list, place, shadow = true, mat = flat) => {
    const m = new THREE.InstancedMesh(geo, mat, list.length)
    const o = new THREE.Object3D()
    list.forEach((q, i) => { o.rotation.set(0, 0, 0); o.scale.setScalar(1); place(o, q, i); o.updateMatrix(); m.setMatrixAt(i, o.matrix) })
    m.castShadow = shadow
    m.frustumCulled = false
    scene.add(m)
  }
  many(palmGeometry(), PALMS, (o, q, i) => { o.position.set(q.x, groundY(q.x, q.z), q.z); o.rotation.y = rand(i) * 6.3; o.scale.setScalar(1.05 + rand(i + 7) * 0.6) }, true, new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide, emissive: '#1d3a2a' }))
  many(new Batch().add(new THREE.CylinderGeometry(0.07, 0.12, 6.4, 6), '#4a3d58', [0, 3.2, 0]).box(1.8, 0.1, 0.1, '#4a3d58', [0.85, 6.35, 0]).box(0.7, 0.12, 0.3, '#fff0c9', [1.5, 6.28, 0]).geometry(), LAMPS, (o, q) => { o.position.set(q.x, groundY(q.x, q.z), q.z); o.rotation.y = q.face > 0 ? 0 : PI; if (q.small) o.scale.setScalar(0.55) }, false)

  const glow = glowMap()
  const dots = []
  const tint = []
  const dot = (x, y, z, c) => { dots.push(x, y, z); tint.push(...new THREE.Color(c).toArray()) }
  LAMPS.forEach((q) => dot(q.x + q.face * 1.5 * (q.small ? 0.55 : 1), q.small ? 3.6 : 6.2, q.z, '#ffc27a'))
  dot(LIGHTHOUSE.x, 29.4, 0, '#fff1b8')
  const haloGeo = new THREE.BufferGeometry()
  haloGeo.setAttribute('position', new THREE.Float32BufferAttribute(dots, 3))
  haloGeo.setAttribute('color', new THREE.Float32BufferAttribute(tint, 3))
  const halos = new THREE.PointsMaterial({ map: glow, size: 5, vertexColors: true, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false })
  scene.add(new THREE.Points(haloGeo, halos))
  // Pools of light on the ground, under lamps and shopfronts.
  const poolGeo = []
  const pool = (x, z, w, d, c) => poolGeo.push([x, z, w, d, c])
  LAMPS.forEach((q) => !q.small && pool(q.x + q.face * 1.5, q.z, 13, 13, '#ff9d4d'))
  BUILDINGS.forEach((b) => b.place && pool(b.x - b.w / 2 - 7, b.z, 22, 20, b.place.colour))
  const poolMat = new THREE.MeshBasicMaterial({ map: glow, vertexColors: true, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 })
  {
    const pos = []; const uv = []; const col = []
    for (const [x, z, w, d, c] of poolGeo) {
      const k = new THREE.Color(c)
      for (const [a, b] of [[-1, 1], [1, 1], [1, -1], [-1, 1], [1, -1], [-1, -1]]) { pos.push(x + a * w / 2, 0.2, z + b * d / 2); uv.push((a + 1) / 2, (b + 1) / 2); col.push(k.r, k.g, k.b) }
    }
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
    g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2))
    g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3))
    scene.add(new THREE.Mesh(g, poolMat))
  }

  // ---- Signs and place markers
  const beamMap = canvasTexture(4, 64, (x) => { const g = x.createLinearGradient(0, 0, 0, 64); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(255,255,255,.85)'); x.fillStyle = g; x.fillRect(0, 0, 4, 64) })
  const ring = new THREE.CylinderGeometry(1, 1, 1, 28, 1, true)
  const beam = (colour) => { const m = new THREE.Mesh(ring, new THREE.MeshBasicMaterial({ map: beamMap, color: colour, transparent: true, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, opacity: 0.6, depthWrite: false, toneMapped: false, fog: false })); m.frustumCulled = false; return m }
  const markers = PLACES.map((p) => {
    const m = beam(p.colour)
    m.position.set(p.x, groundY(p.x, p.z) + 1.1, p.z)
    m.scale.set(1.3, 2.2, 1.3)
    scene.add(m)
    const sign = neonSign(p.sign, p.colour, p.id === 'experience' ? 4 : 3)
    sign.rotation.y = -PI / 2
    if (p.id === 'beyond') { sign.position.set(STAGE.x + 3.9, 10, STAGE.z); sign.rotation.y = PI / 2 }
    else if (p.id === 'contact') { sign.position.set(-229, 6, 0); sign.rotation.y = PI / 2 }
    else sign.position.set(p.x + 0.9, p.id === 'experience' ? 11 : 6.4, p.z)
    scene.add(sign)
    if (p.id === 'experience') { const top = neonSign(p.sign, p.colour, 5); top.position.set(p.x + 1.9, 82, p.z); top.rotation.y = -PI / 2; scene.add(top) }
    return m
  })

  // ---- A little plane towing her message along the beach
  const plane = new THREE.Group()
  const pb = new Batch().add(new THREE.CapsuleGeometry(0.7, 4, 4, 10), '#fbf3ea', [0, 0, 0], [PI / 2, 0, 0]).box(9, 0.14, 1.4, '#e8503a', [0, 0.6, 0.6]).box(3, 0.1, 0.8, '#e8503a', [0, 0.2, -2.4]).box(0.1, 1.3, 0.9, '#e8503a', [0, 0.8, -2.4])
  const banner = neonSign('OPEN TO INTERESTING PROBLEMS', '#ffd23f', 5)
  banner.rotation.y = PI / 2
  banner.position.z = -20
  const back = banner.clone()
  back.rotation.y = -PI / 2
  plane.add(pb.mesh(flat), banner, back)
  scene.add(plane)

  // ---- Lighthouse beam
  const ray = new THREE.Mesh(new THREE.CylinderGeometry(9, 0.6, 110, 16, 1, true).translate(0, 55, 0).rotateX(PI / 2), new THREE.MeshBasicMaterial({ color: '#ffe9a8', transparent: true, opacity: 0.1, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false }))
  ray.position.set(LIGHTHOUSE.x, 29.4, 0)
  scene.add(ray)

  // ---- People and cars
  const her = cast.her()
  scene.add(her.root)
  const blob = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 1.3).rotateX(-PI / 2), new THREE.MeshBasicMaterial({ map: glow, color: '#1b1030', transparent: true, opacity: 0.5, depthWrite: false }))
  scene.add(blob)
  const beams = new THREE.Mesh(new THREE.PlaneGeometry(9, 20).rotateX(-PI / 2).translate(0, 0, 10), new THREE.MeshBasicMaterial({ map: glow, color: '#ffe2a6', transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4 }))
  scene.add(beams)
  const drawCars = createCars(cast, [...sim.cars, ...sim.traffic], scene)
  // Stage lights only burn during the show.
  const show = [-5, 0, 5].map((z, i) => { const l = new THREE.PointLight(['#ff4fa0', '#ffcf7a', '#45b8ff'][i], 0, 26, 1.4); l.position.set(STAGE.x + 4.5, 7, STAGE.z + z); scene.add(l); return l })
  const band = [0, 1, 2].map((i) => {
    const p = cast.person('band')
    p.root.add(createDhol())
    p.root.visible = false
    scene.add(p.root)
    p.seed = i
    return p
  })
  const herDhol = createDhol()
  herDhol.visible = false
  her.root.add(herDhol)

  // Strollers
  const LOOKS = ['woman1', 'man1', 'woman2', 'man2']
  const crowd = Array.from({ length: lite ? 9 : 18 }, (_, i) => {
    const who = cast.person(LOOKS[i % 4])
    scene.add(who.root)
    return { who, beach: i % 3 === 0, cx: COLS[floor(rand(i) * 2)], cz: ROWS[1 + floor(rand(i + 20) * 4)], s: rand(i + 3) * 240, dir: i % 2 ? 1 : -1, v: 1.15 + rand(i + 6) * 0.4, x: 0, z: 0, hop: 0, ox: 0, oz: 0, h: 0 }
  })

  // ---- Mission bits
  const tagSprite = (text) => {
    const map = canvasTexture(512, 128, (x, w, h) => { x.font = '800 46px Syne, sans-serif'; const tw = x.measureText(text).width + 60; x.fillStyle = '#ffd23f'; x.beginPath(); x.roundRect((w - tw) / 2, 18, tw, h - 36, 46); x.fill(); x.fillStyle = '#1b1030'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(text, w / 2, h / 2 + 2) })
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map, depthWrite: false, fog: false, toneMapped: false }))
    s.scale.set(6, 1.5, 1)
    return s
  }
  let goals = []
  function showGoals(list, people) {
    goals.forEach((g) => { scene.remove(g.group); g.group.traverse((o) => { o.material?.map !== beamMap && o.material?.map?.dispose(); o.material?.dispose?.() }) })
    band.forEach((b) => { b.root.visible = false })
    goals = list.map((q, i) => {
      const group = new THREE.Group()
      group.position.set(q.x, groundY(q.x, q.z), q.z)
      const b = beam(q.go ? '#ff4fa0' : '#ffd23f')
      b.scale.set(q.go ? 3.6 : 2, 7, q.go ? 3.6 : 2)
      b.position.y = 3.5
      group.add(b)
      if (q.tag) { const s = tagSprite(q.tag); s.position.y = people ? 3 : 2.4; group.add(s) }
      if (people) { band[i].root.visible = true; band[i].root.position.set(q.x, groundY(q.x, q.z), q.z) }
      scene.add(group)
      return { q, group }
    })
  }
  // Pink arrows on the road: the way to the next stop.
  const arrowShape = new THREE.Shape()
  for (const [x, y] of [[-1.15, -0.5], [0, 0.55], [1.15, -0.5], [1.15, 0.25], [0, 1.3], [-1.15, 0.25]]) arrowShape.lineTo(x, y)
  const arrows = new THREE.InstancedMesh(new THREE.ShapeGeometry(arrowShape).rotateX(PI / 2).scale(1, -1, 1), new THREE.MeshBasicMaterial({ color: '#ff3f9c', side: THREE.DoubleSide, transparent: true, opacity: 0.92, toneMapped: false, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -6 }), 26)
  arrows.frustumCulled = false
  scene.add(arrows)
  function drawArrows(t) {
    const goal = party > 0 ? null : sim.mission?.left[0]
    let n = 0
    if (goal) {
      const pts = route(sim.her, goal)
      const start = sim.her.car ? 9 : 4
      let next = start - ((t * 5) % 7)
      if (next < start - 3) next += 7
      let done = 0
      for (let i = 1; i < pts.length && n < 26; i++) {
        const [a, b] = [pts[i - 1], pts[i]]
        const len = Math.hypot(b.x - a.x, b.z - a.z)
        while (next < done + len && n < 26) {
          const k = (next - done) / len
          const [x, z] = [a.x + (b.x - a.x) * k, a.z + (b.z - a.z) * k]
          o.position.set(x, groundY(x, z) + 0.06, z)
          o.rotation.set(0, Math.atan2(b.x - a.x, b.z - a.z), 0)
          o.scale.setScalar(sim.her.car ? 1.15 : 0.6)
          o.updateMatrix()
          arrows.setMatrixAt(n++, o.matrix)
          next += 7
        }
        done += len
      }
    }
    arrows.count = n
    arrows.instanceMatrix.needsUpdate = true
  }
  const bits = Array.from({ length: 160 }, () => ({ life: 0, p: V(0, -50, 0), v: V(0, 0, 0), r: 0 }))
  const confetti = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.22, 0.14), new THREE.MeshBasicMaterial({ side: THREE.DoubleSide, toneMapped: false }), bits.length)
  confetti.frustumCulled = false
  bits.forEach((_, i) => confetti.setColorAt(i, new THREE.Color(['#ffd23f', '#ff4fa0', '#45e0ff', '#ff8a1f', '#fff'][i % 5])))
  scene.add(confetti)
  let nextBit = 0
  function burst(x, y, z, n, force = 5) {
    for (let i = 0; i < n; i++) { const b = bits[nextBit++ % bits.length]; b.life = 1.6; b.p.set(x, y, z); const a = Math.random() * 6.3; const r = Math.random() * force; b.v.set(cos(a) * r, 3 + Math.random() * force, sin(a) * r) }
  }

  // ---- Camera
  const view = { yaw: -0.62, pitch: 0.1, dist: 5, idle: 9, target: V(sim.her.x, 1.6, sim.her.z), shake: 0, intro: 0, fov: 62 }
  let night = 0
  let nightGoal = 0
  let party = 0
  const o = new THREE.Object3D()
  const a = new THREE.Color()
  const b2 = new THREE.Color()

  function strollers(dt, t) {
    const p = sim.her
    const fast = p.car && abs(p.car.speed) > 3
    const watching = party > 0
    crowd.forEach((c, i) => {
      if (watching) {
        // Everyone comes to the show.
        const gx = STAGE.x + 7 + floor(i / 6) * 1.6 + rand(i) * 0.6
        const gz = STAGE.z - 5.5 + (i % 6) * 2.1 + rand(i + 1) * 0.5
        Object.assign(c, { x: gx, z: gz, h: -PI / 2 })
        c.who.root.position.set(gx, abs(sin(t * 6.9 + i)) * 0.22, gz)
        c.who.idle(t)
      } else {
        c.s += c.v * c.dir * dt
        if (c.beach) {
          const z = ((((c.s + i * 23) % 330) + 330) % 330) - 165
          c.x = -92 - (i % 2) * 1.6
          c.z = z
          c.h = c.dir > 0 ? 0 : PI
        } else {
          const e = 31.4
          const L = e * 8
          const d = ((c.s % L) + L) % L
          const [side, k] = [floor(d / (e * 2)), (d % (e * 2)) - e]
          const [x, z, h] = [[k, -e, PI / 2], [e, k, 0], [-k, e, -PI / 2], [-e, -k, PI]][side]
          c.x = c.cx + x
          c.z = c.cz + z
          c.h = h + (c.dir > 0 ? 0 : PI)
        }
        const dx = c.x + c.ox - p.x
        const dz = c.z + c.oz - p.z
        const d = Math.hypot(dx, dz)
        if (d < (fast ? 5 : 1)) { c.ox += (dx / (d || 1)) * (fast ? 16 : 3) * dt; c.oz += (dz / (d || 1)) * (fast ? 16 : 3) * dt; if (fast && c.hop <= 0) c.hop = 0.6 }
        else { c.ox *= 1 - min(1, dt); c.oz *= 1 - min(1, dt) }
        c.hop -= dt
        c.x += c.ox
        c.z += c.oz
        const near = Math.hypot(c.x - camera.position.x, c.z - camera.position.z) < 95
        c.who.root.visible = near
        if (near) {
          c.who.root.position.set(c.x, groundY(c.x, c.z), c.z)
          c.who.move(t, c.hop > 0 ? 4.5 : c.v)
        }
      }
      c.who.root.rotation.y = c.h
      if (watching) c.who.root.visible = true
    })
  }

  const api = {
    view, showGoals, burst,
    setNight: (n) => { nightGoal = n },
    startParty() { party = 0.001; band.forEach((b, i) => { b.root.visible = true; b.root.position.set(STAGE.x + 0.5, 1.2, STAGE.z + [-4.6, 4.6, -2.2][i]); b.root.rotation.y = PI / 2 }); herDhol.visible = true; view.partyYaw = 0 },
    endParty() { party = 0; show.forEach((l) => { l.intensity = 0 }); herDhol.visible = false; band.forEach((b) => { b.root.visible = false }) },
    resize() {
      const w = canvas.clientWidth
      const h = canvas.clientHeight
      renderer.setPixelRatio(ratio)
      renderer.setSize(w, h, false)
      camera.aspect = w / h
      camera.updateProjectionMatrix()
    },
    // Slow laptop or phone: give up sharpness first, then shadows.
    ease() {
      if (ratio > 1) { ratio = 1; api.resize(); return 'ratio' }
      if (sun.castShadow) { sun.castShadow = false; return 'shadows' }
      if (ratio > 0.75) { ratio = 0.75; api.resize(); return 'small' }
      return null
    },
    render(dt, waving) {
      const t = sim.time
      const p = sim.her
      uniforms.uTime.value = t
      night += (nightGoal - night) * min(1, dt * 0.8)
      uniforms.uNight.value = night
      fill.color.copy(a.set(SUNSET.sky).lerp(b2.set(NIGHT.sky), night))
      fill.groundColor.copy(a.set(SUNSET.ground).lerp(b2.set(NIGHT.ground), night))
      fill.intensity = SUNSET.fill + (NIGHT.fill - SUNSET.fill) * night
      sun.color.copy(a.set(SUNSET.light).lerp(b2.set(NIGHT.light), night))
      sun.intensity = SUNSET.power + (NIGHT.power - SUNSET.power) * night
      scene.fog.color.copy(a.set(SUNSET.fog).lerp(b2.set(NIGHT.fog), night))
      wallMats.forEach((m) => { m.emissiveIntensity = 0.3 + night * 0.75 })
      const env = envs[night > 0.5 ? 1 : 0]
      if (scene.environment !== env) scene.environment = env
      scene.environmentIntensity = night > 0.5 ? 0.9 : 0.75
      neonMat.color.setScalar(0.85 + night * 0.4)
      halos.opacity = 0.3 + night * 0.65
      poolMat.opacity = 0.1 + night * 0.38
      ray.visible = night > 0.3
      ray.material.opacity = night * 0.17
      ray.rotation.y = t * 0.5
      wheel.rotation.x = t * 0.12

      const pz = ((t * 13) % 520) - 230
      plane.position.set(-128, 44 + sin(t * 0.5) * 2, pz)
      plane.rotation.z = sin(t * 0.7) * 0.06

      // Her
      const car = p.car
      if (party > 0) {
        party += dt
        show.forEach((l, i) => { l.intensity = 70 + sin(t * 6.9 + i * 2) * 35 })
        her.root.position.set(STAGE.x + 2.2, 1.2, STAGE.z)
        her.root.rotation.y = PI / 2
        her.drum(t)
        band.forEach((b, i) => b.drum(t, i * 0.06))
        if (floor(party * 2.2) !== floor((party - dt) * 2.2)) burst(STAGE.x + 4, 3, STAGE.z + (Math.random() - 0.5) * 14, 12, 7)
      } else if (car) {
        her.root.position.set(car.x, car.y, car.z)
        her.root.rotation.y = car.h
        her.drive(t, car.steer)
      } else {
        her.stand()
        her.root.position.set(p.x, p.y, p.z)
        her.root.rotation.y = p.h
        if (waving) her.wave(t)
        else if (p.y > groundY(p.x, p.z) + 0.25) her.air(t)
        else if (p.speed > 0.15) her.move(t, p.speed)
        else her.idle(t)
      }
      beams.visible = !!car && night > 0.05
      if (car) { beams.position.set(car.x, car.y + 0.2, car.z); beams.rotation.y = car.h; beams.material.opacity = night * 0.55 }
      blob.visible = !car && party <= 0
      blob.position.set(p.x, groundY(p.x, p.z) + 0.03, p.z)
      drawCars(dt, car, groundY)
      if (!party) band.forEach((b, i) => b.root.visible && (b.root.rotation.y = Math.atan2(p.x - b.root.position.x, p.z - b.root.position.z), b.drum(t, i * 0.3)))
      strollers(dt, t)
      drawArrows(t)

      markers.forEach((m, i) => { m.scale.y = 2.2 + sin(t * 3 + i) * 0.25 })
      goals.forEach(({ q, group }, i) => {
        if (q.car) group.position.set(q.x, groundY(q.x, q.z), q.z)
        group.visible = sim.mission?.left[0] === q
        if (band[i] && !party && q.tag === 'Drummer') band[i].root.visible = group.visible
        group.children[1] && (group.children[1].position.y = (q.tag === 'Drummer' ? 3 : 2.4) + sin(t * 3 + i) * 0.2)
      })
      bits.forEach((b, i) => {
        if (b.life > 0) { b.life -= dt; b.v.y -= 7 * dt; b.v.multiplyScalar(1 - dt * 0.8); b.p.addScaledVector(b.v, dt); b.r += dt * 8 } else b.p.y = -50
        o.position.copy(b.p); o.rotation.set(b.r, b.r * 0.7 + i, 0); o.scale.setScalar(1); o.updateMatrix(); confetti.setMatrixAt(i, o.matrix)
      })
      confetti.instanceMatrix.needsUpdate = true

      // Camera: swoops in from the sea first, then follows.
      const speed = car ? abs(car.speed) : p.speed
      const height = car ? 1.25 : 1.4
      const want = car ? 6.4 + speed * 0.08 : 3.5
      view.dist += (want - view.dist) * min(1, dt * 3)
      const tx = party > 0 ? STAGE.x + 2 : p.x
      const tz = party > 0 ? STAGE.z : p.z
      const ty = party > 0 ? 3 : p.y + height
      view.target.x += (tx - view.target.x) * min(1, dt * 14)
      view.target.z += (tz - view.target.z) * min(1, dt * 14)
      view.target.y += (ty - view.target.y) * min(1, dt * 10)
      let yaw = view.yaw
      let dist = view.dist
      let pitch = view.pitch
      if (party > 0) { yaw = -PI / 2 + sin(party * 0.35) * 0.75; dist = 19 - min(4.5, party * 0.7); pitch = 0.2 }
      const f = V(sin(yaw) * cos(pitch), -sin(pitch), cos(yaw) * cos(pitch))
      for (let d = 0.8; d < dist; d += 0.45) if (insideBuilding(view.target.x - f.x * d, view.target.y - f.y * d, view.target.z - f.z * d)) { dist = max(0.9, d - 0.45); break }
      camera.position.copy(view.target).addScaledVector(f, -dist)
      camera.position.y = max(camera.position.y, 0.5)
      const aim = view.target.clone()
      if (view.intro > 0) {
        const k = view.intro * view.intro * (3 - 2 * view.intro)
        camera.position.lerp(V(-215, 34, -70), k)
        aim.lerp(V(-60, 16, 0), k)
      }
      view.shake = max(0, view.shake - dt * 2.5)
      camera.position.x += sin(t * 71) * view.shake * 0.16
      camera.position.y += cos(t * 83) * view.shake * 0.12
      camera.lookAt(aim)
      const fov = (camera.aspect < 0.8 ? 74 : 60) + min(16, speed * 0.55)
      view.fov += (fov - view.fov) * min(1, dt * 3)
      camera.fov = view.fov
      camera.updateProjectionMatrix()
      sky.position.set(camera.position.x, 0, camera.position.z)

      const sx = Math.round(p.x / 3) * 3
      const sz = Math.round(p.z / 3) * 3
      sun.target.position.set(sx, 0, sz)
      sun.position.set(sx, 0, sz).addScaledVector(V(-0.72, 0.62, -0.32).normalize(), 130)
      renderer.render(scene, camera)
    },
    info: () => renderer.info.render,
    dispose() {
      scene.traverse((q) => { q.geometry?.dispose(); const ms = [].concat(q.material ?? []); ms.forEach((m) => { m.map?.dispose(); m.emissiveMap?.dispose(); m.dispose() }) })
      renderer.dispose()
    },
  }
  return api
}
