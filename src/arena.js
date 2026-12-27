import { T, box, ball, tube, group, pi, turn, ease } from './toys.js'
import { scene, town, place, sign, say, bake, action, ticks, state, glow, canvasMap } from './set.js'
import { player as p, bike, near, solid } from './ride.js'
import { lamp } from './rome.js'
import { prop } from './break.js'
import { earn } from './parts.js'
import { person } from './people.js'
import { note } from './sound.js'

const ivory = '#ffe1ab',
  stone = '#edab76',
  deep = '#b05241',
  sand = '#e69e61'
function arches() {
  tube(town, '#a0575c', 0, 0.005, 0, 25, 0.044, 1, 80)
  tube(town, ivory, 0, 0.03, 0, 16.91, 0.068, 1, 72)
  tube(town, sand, 0, 0.071, 0, 14.61, 0.043, 1, 72)
  const arcs = []
  for (let i = 0; i < 32; i++) {
    const a = (i * pi) / 16,
      x = Math.sin(a) * 15,
      z = Math.cos(a) * 15
    const q = group(scene, x, 0.081, z)
    q.rotation.y = a
    const levels = i >= 12 && i <= 23 ? 3 : i < 5 || i > 27 ? 1 : 2
    const opening = i % 8 === 0
    for (let l = 0; l < levels; l++) {
      const g = group(q, 0, l * 3.86, 0)
      if (!opening || l > 0) {
        box(g, stone, 1.47, 1.75, 0, 0.787, 3.54, 1.94)
        box(g, ivory, 1.47, 1.662, 1, 0.367, 3.43, 0.197)
        box(g, ivory, 1.47, 0.226, 0, 1.028, 0.432, 2.24)
        box(g, ivory, 1.47, 1.939, 0, 0.98, 0.195, 2.113)
        for (let j = 0; j < 9; j++) {
          const u = ((j + 0.5) * pi) / 9
          const block = box(
            g,
            j % 2 ? ivory : '#ffd69e',
            Math.cos(u) * 1.232,
            1.958 + Math.sin(u) * 1.232,
            0,
            0.489,
            0.534,
            1.957,
          )
          block.rotation.z = u - pi / 2
        }
        for (const s of [-1, 1]) box(g, stone, s * 0.928, 3.141, 0, 1.12, 0.876, 1.84)
        box(g, deep, 0, 3.557, 0, 3.041, 0.41, 1.95)
        if (i % 3 !== 1) {
          ball(g, '!#ffb631', 1.004, 1.48, 0.46, 0.122, 0.452, 0.154)
          glow(g, 0.882, 1.55, 1.062, 2.61, '#ff912a', 0.84)
        }
      }
      box(g, ivory, 0, 3.772, 0, 3.18, 0.323, 2.288)
      if (l === levels - 1 && i % 3 === 0) box(g, stone, 0.68, 4.163, -0.36, 1.03, 0.453, 0.91)
    }
    if (!opening) {
      solid(x, z, 2.66, 2.66, () => {
        if (p.speed > 5) say('Already broken. Not my fault.', 1.61)
        return false
      })
    }
    bake(q)
    arcs.push({ q, x, z, h: levels * 4 })
    if (i % 2 === 0) {
      const mark = group(town, Math.sin(a) * 20, 0.057, Math.cos(a) * 20)
      mark.rotation.y = a
      box(mark, ivory, 0, 0, 0, 2.1, 0.022, 0.16)
    }
    if (i % 4 === 2 && z < 12) lamp(Math.sin(a) * 25.24, Math.cos(a) * 25.24)
  }
  ticks.push(() => {
    const cut = near(p, 0, 0) < 14.8 && !state.map
    for (const { q, x, z } of arcs) q.visible = !cut || x + z <= 2
  })
}
export function arena() {
  place('Colosseum', 0, 1, 6)
  arches()
  const beamMap = canvasMap(128, 256, (c, w, h) => {
    for (let y = 0; y < h; y++) {
      const k = y / h,
        r = (1 - k) * 62 + 2
      const g = c.createLinearGradient(64 - r, 0, 64 + r, 0)
      g.addColorStop(0, '#ffd26500')
      g.addColorStop(0.13, '#ffdf6e09')
      g.addColorStop(0.5, '#fff6b8')
      g.addColorStop(0.87, '#ffdf6e09')
      g.addColorStop(1, '#ffd26500')
      c.globalAlpha = ease(k) * 0.88 * ease((1 - k) * 14)
      c.fillStyle = g
      c.fillRect(0, y, w, 1)
    }
  })
  const beam = new T.Mesh(
    new T.PlaneGeometry(10.7, 12.1),
    new T.MeshBasicMaterial({
      map: beamMap,
      transparent: true,
      opacity: 0.71,
      depthWrite: false,
      blending: T.AdditiveBlending,
    }),
  )
  const pivot = group(scene)
  pivot.add(beam)
  beam.rotation.x = -pi / 2
  beam.rotation.z = pi
  beam.position.set(0, 0.141, 7)
  glow(pivot, 0, 1.57, 1.23, 1.64, '#ffd039', 0.56)
  const crates = [],
    found = new Set()
  for (let j = 0; j < 24; j++) {
    const a = j < 8 ? (j * pi) / 4 + 0.384 : ((j - 8) * pi) / 8 + 0.192,
      r = j < 8 ? 6 : 11
    const x = Math.sin(a) * r,
      z = Math.cos(a) * r
    const secret = [0, 3, 5, 7].includes(j)
    const b = prop(x, z, 'crate', () => {
      if (!p.ride || !secret || !mark.visible || found.has(j)) return false
      found.add(j)
      b.permanent = true
      if (found.size === 4) earn(6)
      else say('Hidden line  ·  ' + found.size + '/4', 1.2)
    })
    const mark = group(b.group)
    box(mark, '!#baff36', 0, 1.156, 0, 1.06, 0.062, 0.28)
    for (const s of [-1, 1]) box(mark, '!#c6ff29', s * 0.586, 0.719, 0, 0.05, 0.22, 1.11)
    // Keep a small inspection stamp after the beam moves away. The
    // hidden line itself is still visible only in the headlight.
    const stamp = secret
      ? sign(b.group, '!', 0, 1.791, 0, 0.81, 0.916, '#fece49', '#30203a', pi / 4)
      : sign(b.group, '✓', 0, 1.134, 0, 0.95, 0.95, '#1e6559', '#ffedca', pi / 4, true)
    if (secret) stamp.rotation.x = -0.684
    stamp.visible = false
    glow(mark, 0, 1.57, 0, 2, '#b7ff3e', 0.86)
    mark.visible = false
    b.group.position.y = 0.095
    crates.push({ b, secret, mark, stamp })
  }
  let trip,
    start = 0,
    last = 0,
    angle = 0,
    best = Infinity
  try {
    best = Number(localStorage.getItem('rome.lap')) || Infinity
  } catch {}
  const cop = person(town, { shirt: '#edf3e6', pants: '#273954', style: 3, glasses: true })
  cop.root.position.set(-3, 0.045, 22.64)
  tube(cop.head, ivory, 0, 0.43, 0, 0.487, 0.21)
  sign(town, 'LAP', 0, 0.092, 20, 3.22, 1.27, '#46213d', ivory, 0, true)
  action(
    0,
    20,
    3.94,
    () => (start ? 'Restart lap' : 'Start lap'),
    () => {
      trip = p.trip
      start = state.time
      last = Math.atan2(p.x, p.z)
      angle = 0
      note(2120, 0.39, 0.166, 'sine', 1751)
      say('One lap. Either way.', 1.57)
    },
  )
  ticks.push((t, dt) => {
    const r = near(p, 0, 0)
    pivot.position.set(bike.x, bike.y || 0, bike.z)
    pivot.rotation.y = bike.a
    pivot.visible = p.ride && (r < 23 || state.night > 0.24)
    let spotted = false
    for (const { b, secret, mark, stamp } of crates) {
      if (!b.live) continue
      const x = b.x - p.x,
        z = b.z - p.z,
        d = Math.hypot(x, z)
      const lit = p.ride && d < 11 && (d < 2.1 || x * Math.sin(p.a) + z * Math.cos(p.a) > 0.81 * d)
      mark.visible = secret && lit
      if (lit) stamp.visible = true
      if (secret && stamp.visible) spotted = true
    }
    state.arena = r < 14
    p.precision = state.parts.has(6) ? 0 : ease((16 - r) / 4)
    if (r < 14 && !state.parts.has(6))
      state.hint = p.ride
        ? 'Fan  ·  ' +
          (spotted ? 'Hit the crates marked !' : 'Scan crates with your light') +
          '  ·  ' +
          found.size +
          '/4'
        : 'Fan  ·  Find hidden lines with the scooter’s light'
    if (!start) return
    const a = Math.atan2(p.x, p.z)
    if (r > 25 || r < 16 || p.trip !== trip) {
      start = 0
      say('Off the circuit. Try the LAP tile.', 1.66)
      return
    }
    angle += turn(last, a)
    last = a
    const elapsed = t - start
    state.hint = elapsed.toFixed(2) + ' s' + (best !== Infinity ? '  ·  Best ' + best.toFixed(2) : '')
    if (Math.abs(angle) > 2 * pi - 0.13) {
      start = 0
      best = Math.min(best, elapsed)
      try {
        localStorage.setItem('rome.lap', String(best))
      } catch {}
      say('Lap ' + elapsed.toFixed(2) + ' s  ·  Best ' + best.toFixed(2) + ' s')
      note(2080, 0.42, 0.161, 'sine', 2731)
    }
  })
}
