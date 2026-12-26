import * as T from 'three'
import { RoundedBoxGeometry } from '../vendor/RoundedBoxGeometry.js'
export { T }
export const pi = Math.PI,
  clamp = (n, a = 0, b = 1) => Math.min(b, Math.max(a, n)),
  mix = (a, b, t) => a + (b - a) * t
export const turn = (from, to) => Math.atan2(Math.sin(to - from), Math.cos(to - from))
export const ease = (x) => {
  x = clamp(x)
  return x * x * (3 - 2 * x)
}
let seed = 160
export function random() {
  seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
  return seed / 4294967296
}
export function put(parent, obj, x = 0, y = 0, z = 0) {
  parent.add(obj)
  obj.position.set(x, y, z)
  return obj
}
export function group(p, ...xyz) {
  return put(p, new T.Group(), ...xyz)
}
const cube = new T.BoxGeometry(),
  soft = new RoundedBoxGeometry(1, 1, 1, 1, 0.115)
const orb = new T.DodecahedronGeometry(1, 0),
  round = new T.SphereGeometry(1, 16, 10)
const shapes = new Map(),
  paint = new Map()
export function mat(c) {
  if (c.isMaterial) return c
  if (!paint.has(c))
    paint.set(
      c,
      c.startsWith('!')
        ? new T.MeshBasicMaterial({ color: c.slice(1) })
        : new T.MeshLambertMaterial({ color: c }),
    )
  return paint.get(c)
}
export function shape(p, g, c, x, y, z, w = 1, h = 1, d = 1) {
  const m = put(p, new T.Mesh(g, mat(c)), x, y, z)
  m.scale.set(w, h, d)
  m.receiveShadow = true
  m.castShadow = !m.material.isMeshBasicMaterial
  return m
}
export function box(p, c, x, y, z, w, h, d, b = false) {
  return shape(p, b ? soft : cube, c, x, y, z, w, h, d)
}
export function ball(p, c, x, y, z, w, h = w, d = w, smooth = false) {
  return shape(p, smooth ? round : orb, c, x, y, z, w, h, d)
}
export function tube(p, c, x, y, z, r, h, ratio = 1, n = 12) {
  const key = ratio + ':' + n
  if (!shapes.has(key)) shapes.set(key, new T.CylinderGeometry(ratio, 1, 1, n))
  return shape(p, shapes.get(key), c, x, y, z, r, h, r)
}
export function span(p, c, a, b, r, flat = false) {
  const v = new T.Vector3(...b).sub(new T.Vector3(...a))
  const m = flat ? box(p, c, 0, 0, 0, r, v.length(), r, true) : tube(p, c, 0, 0, 0, r, v.length(), 1, 8)
  m.position.fromArray(a).addScaledVector(v, 0.5)
  m.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), v.normalize())
  return m
}
