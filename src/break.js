import { earn } from './parts.js'
import { T, box, ball, tube, group, span, random, pi, clamp } from './toys.js'
import { scene, state, say, ticks, sign, shade, bake, town } from './set.js'
import { solid, near, player as p } from './ride.js'
import { smash } from './sound.js'
import { awning, pot } from './rome.js'

const pool = [],
  props = []
const types = {
  crate: [1.13, 1.12, 1.13, '#c27a36', 34],
  letter: [1.19, 1.2, 1.14, '#e3813c', 0],
  urn: [0.99, 1.48, 0.99, '#dc5927', 95],
  pot: [0.88, 1.14, 0.86, '#ab4327', 12],
  wall: [3.8, 1.08, 0.57, '#de6944', 62],
  fort: [0.72, 2.4, 4.52, '#ba4f35', 256],
  cone: [0.6, 0.9, 0.6, '#fa4c19', 6],
  gate: [2.64, 1, 0.6, '#ec4429', 33],
  bin: [1.67, 1.32, 0.93, '#288472', 74],
  stall: [3, 2.65, 1.94, '#ce3846', 153],
}
export function shatter(x, y, z, c, n = 8, paper = false) {
  for (let i = 0; i < n; i++) {
    let bit = pool.find((q) => q.life <= 0)
    if (!bit) {
      if (pool.length > 119) bit = pool.reduce((a, b) => (a.life < b.life ? a : b))
      else {
        const mesh = box(scene, '#ffffff', 0, 0, 0, 0.2, 0.2, 0.2, true)
        mesh.material = mesh.material.clone()
        bit = { mesh }
        pool.push(bit)
      }
    }
    const { mesh } = bit
    const a = random() * pi * 2,
      v = 1 + random() * 5,
      s = 0.11 + random() * 0.23
    Object.assign(bit, {
      vx: Math.sin(a) * v + p.vx * 0.48,
      vz: Math.cos(a) * v + p.vz * 0.48,
      vy: 1 + 5 * random(),
      spin: random() * 17 - 8,
      paper,
      s,
      life: 2 + random(),
    })
    mesh.visible = true
    mesh.position.set(x + random() - 0.5, y + random() * 0.63, z + random() - 0.5)
    mesh.scale.set(s * 1.7, paper ? 0.018 : s * 0.69, s)
    mesh.material.color.set(paper ? '#fff5dc' : c).multiplyScalar(0.69 + random() * 0.64)
  }
}
export function prop(x, z, kind, callback) {
  const [w, h, d, c, price] = types[kind],
    q = group(scene, x, 0, z)
  const wood = '#ffc36d',
    white = '#ffedcd'
  shade(q, 0, 0, 2 * w, 2 * d)
  switch (kind) {
    case 'wall':
    case 'fort':
      if (kind === 'fort') q.rotation.y = pi / 2
      for (let j = 0; j < Math.round(h / 0.36); j++)
        for (let i = -2; i <= 2; i++)
          box(
            q,
            (j + i) % 3 ? c : '#f58248',
            i * 0.819 + ((j % 2) - 0.5) * 0.37,
            j * 0.358 + 0.177,
            0,
            0.808,
            0.349,
            0.551,
            true,
          )
      if (kind === 'fort') sign(q, '»   BOOST   »', 0, 1.53, 0.29, 3.8, 0.77)
      break
    case 'pot':
      pot(q, 0, 0, 0)
      break
    case 'urn':
      tube(q, c, 0, 0.39, 0, 0.253, 0.73, 1.98)
      tube(q, c, 0, 0.933, 0, 0.508, 0.42, 0.46)
      tube(q, c, 0, 1.23, 0, 0.219, 0.31, 1.32)
      tube(q, '#753430', 0, 1.39, 0, 0.23, 0.034)
      tube(q, '#ffb364', 0, 0.771, 0, 0.517, 0.12)
      for (const s of [-1, 1]) ball(q, c, s * 0.398, 1.018, 0, 0.142, 0.257, 0.093)
      break
    case 'gate':
      for (const s of [-1, 1])
        for (const j of [-1, 1])
          box(q, '#fff0cc', s * 0.994, 0.53, j * 0.15, 0.116, 1.18, 0.117).rotation.x = j * -0.36
      box(q, white, 0, 0.857, 0, w, 0.467, 0.167)
      for (let i = -2; i <= 2; i++) box(q, c, i * 0.5, 0.857, 0.093, 0.259, 0.451, 0.023).rotation.z = -0.42
      break
    case 'cone':
      box(q, c, 0, 0.077, 0, w, 0.153, d, true)
      tube(q, c, 0, 0.53, 0, 0.261, 0.8, 0.178)
      tube(q, white, 0, 0.588, 0, 0.17, 0.179, 0.686)
      break
    case 'bin':
      box(q, c, 0, 0.679, 0, w, 1.11, d, true)
      box(q, '#273b3a', 0, 1.26, 0, w + 0.1, 0.205, d + 0.175, true)
      sign(q, 'SPQR', 0, 0.806, 0.49, 0.97, 0.376, '#246856')
      break
    case 'stall':
      awning(q, 0, 2.5, 0, w, c)
      box(q, '#b66b31', 0, 0.512, 0, w, 1, 1.6, true)
      for (const s of [-1, 1]) tube(q, '#722e32', s * 1.29, 1.51, -0.47, 0.062, 2.19)
      for (let i = 0; i < 27; i++)
        ball(
          q,
          ['#f55a1c', '#eda625', '#8cbd3e'][i % 3],
          ((i % 9) - 4) * 0.31,
          1.09,
          Math.floor(i / 9) * 0.39 - 0.35,
          0.186,
        )
      break
    default:
      box(q, c, 0, h * 0.5, 0, w, h, d, true)
      for (let j = 0; j < 4; j++) {
        const face = group(q)
        face.rotation.y = j * pi * 0.5
        for (const s of [-1, 1]) box(face, wood, 0, 0.56 + s * 0.479, 0.573, 1.153, 0.143, 0.066)
        box(face, wood, 0, 0.569, 0.581, 0.146, 1.27, 0.065).rotation.z = 0.785
      }
      if (kind === 'letter') sign(q, 'Unfortunately,', 0, 0.641, 0.622, 1.23, 0.395)
  }

  const body = solid(x, z, w, d, (r, b) => {
    if (r.y - (r.floor || 0) > h) return true
    if (kind === 'fort' && !(r.ride && (r.boost || r.vehicle === 'Panda'))) {
      say('Hold boost. The wall started it.', 1.8)
      return false
    }
    if (!r.ride && (!r.boost || r.speed < 2.8)) {
      say('Sprint into it to break it.', 1.25)
      return false
    }
    if (callback?.(q) === false) return true
    if (r.ride && near(r, -80, 26) < 18) earn(0)
    q.visible = b.live = false
    b.cool = 8
    state.damage++
    state.bill += price
    smash(kind)
    shatter(x, h * 0.48, z, c, kind === 'fort' ? 30 : 12, kind === 'letter')
    if (kind === 'letter') say('Your CV is now in circulation.')
    return true
  })
  body.group = q
  props.push(body)
  return body
}
export function debris(dt) {
  for (const q of pool) {
    if (q.life <= 0) continue
    const m = q.mesh,
      v = m.position
    q.life -= dt
    q.vy -= (q.paper ? 8 : 23) * dt
    v.x += q.vx * dt
    v.y += q.vy * dt
    v.z += q.vz * dt
    m.rotation.y += q.spin * dt
    m.rotation.x += q.vz * dt
    if (v.y < q.s * 0.5) {
      v.y = q.s * 0.5
      q.vy *= -0.32
      q.vx *= 0.78
      q.vz *= 0.78
      q.spin *= 0.56
    }
    if (q.life < 0.35) m.scale.multiplyScalar(clamp(1 - dt / Math.max(0.001, q.life)))
    if (q.life <= 0) m.visible = false
  }
  for (const b of props) {
    if (b.live || b.permanent) continue
    b.cool -= dt
    if (b.cool < 0 && near(p, b.x, b.z) > 45) b.live = b.group.visible = true
  }
}
export function mess() {
  for (const row of [
    [-75, 25.44, 'crate'],
    [-74.5, 26.82, 'urn'],
    [-75.3, 24, 'pot'],
    [-79, 30, 'wall'],
    [-82, 29, 'cone'],
    [-83, 24, 'urn'],
    [-86, 23, 'stall'],
    [-65, 26, 'fort'],
    [-60, 30, 'gate'],
    [-63, 28, 'cone'],
    [-91, 25, 'bin'],
  ])
    prop(...row)
  for (let i = 0; i < 24; i++)
    prop(
      -58 + i * 7,
      25.48 + ((i % 3) - 1) * 0.48,
      ['crate', 'cone', 'urn', 'bin', 'gate', 'letter'][i % 6],
    )
}
