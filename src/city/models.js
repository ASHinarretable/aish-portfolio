import * as THREE from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { rand } from './plan.js'

const { PI } = Math
const M = new THREE.Matrix4()
const Q = new THREE.Quaternion()
const EUL = new THREE.Euler()

// Collects many little shapes into one vertex-coloured mesh.
export class Batch {
  constructor() { this.parts = [] }
  add(geo, colour, at = [0, 0, 0], rot = [0, 0, 0], scale = [1, 1, 1]) {
    const g = geo.index ? geo.toNonIndexed() : geo.clone()
    g.deleteAttribute('uv')
    g.applyMatrix4(M.compose(new THREE.Vector3(...at), Q.setFromEuler(EUL.set(...rot)), new THREE.Vector3(...scale)))
    const c = new THREE.Color(colour)
    const n = g.attributes.position.count
    const a = new Float32Array(n * 3)
    for (let i = 0; i < n; i++) c.toArray(a, i * 3)
    g.setAttribute('color', new THREE.BufferAttribute(a, 3))
    this.parts.push(g)
    return this
  }
  box(w, h, d, colour, at, rot) { return this.add(new THREE.BoxGeometry(w, h, d), colour, at, rot) }
  geometry() {
    const g = mergeGeometries(this.parts)
    this.parts.forEach((p) => p.dispose())
    this.parts = []
    return g
  }
  mesh(material) { return new THREE.Mesh(this.geometry(), material) }
}

export const lambert = () => new THREE.MeshLambertMaterial({ vertexColors: true })

export function createDhol() {
  const b = new Batch().add(new THREE.CylinderGeometry(0.24, 0.24, 0.62, 18), '#c8402b', [0, 0, 0], [0, 0, PI / 2])
  for (const s of [-1, 1]) b.add(new THREE.CylinderGeometry(0.25, 0.25, 0.05, 18), '#f4ead2', [s * 0.32, 0, 0], [0, 0, PI / 2])
  for (let i = 0; i < 8; i++) b.box(0.6, 0.012, 0.012, '#ffd23f', [0, Math.sin(i * PI / 4) * 0.245, Math.cos(i * PI / 4) * 0.245])
  const m = b.mesh(lambert())
  m.position.set(0, 0.98, 0.34)
  return m
}

export function palmGeometry() {
  const b = new Batch()
  for (let i = 0; i < 6; i++) b.add(new THREE.CylinderGeometry(0.17 - i * 0.012, 0.2 - i * 0.012, 1.35, 6), i % 2 ? '#8a6248' : '#7a543e', [Math.sin(i * 0.24) * 0.75 * (i / 5), 0.65 + i * 1.28, 0], [0, 0, -0.05 - i * 0.03])
  const top = [0.71, 7.85, 0]
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * PI * 2 + rand(i) * 0.3
    const leaf = new THREE.PlaneGeometry(0.85, 3.3, 2, 5)
    const p = leaf.attributes.position
    for (let k = 0; k < p.count; k++) {
      const t = (p.getY(k) + 1.65) / 3.3
      const x = p.getX(k) * Math.sin(Math.min(1, t * 0.86 + 0.14) * PI)
      p.setXYZ(k, x, Math.sin(t * 2.3) * 0.75 - t * t * 1.5 - Math.abs(x) * 0.5, t * 3)
    }
    leaf.computeVertexNormals()
    b.add(leaf, i % 3 ? '#2f7d54' : '#3f9a5c', top, [0, a, 0])
  }
  return b.geometry()
}
