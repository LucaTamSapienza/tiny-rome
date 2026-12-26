import { T, box, ball, tube, group, span, random, pi } from './toys.js'
import { scene, town, glow, sign, place, bake, state, ticks, hideBehind, terrain, shade } from './set.js'
import { player as p, solid } from './ride.js'
import { house, garden, lamp, pine, tables, leaves } from './rome.js'
import { prop } from './break.js'
const cream = '#ffe2ad',
  rust = '#c94630',
  iron = '#332638'
function tiber() {
  const spill = group(town, -34, 0, 0)
  const water = '#349fb9'
  const glass = new T.MeshBasicMaterial({
    color: '#bee9fe',
    transparent: true,
    opacity: 0.15,
    depthWrite: false,
    side: T.DoubleSide,
  })
  const cup = group(scene, -40, 6.79, -47)
  cup.rotation.set(1.597, 0.46, 0, 'YXZ')
  cup.add(new T.Mesh(new T.CylinderGeometry(6.81, 6.39, 16, 36, 1, true), glass))
  tube(cup, glass, 0, -7.79, 0, 6.36, 0.43, 1, 36)
  shade(scene, -40, -47, 19, 27, 0.122).rotation.set(-pi / 2, 0.46, 0, 'YXZ')
  for (const x of [-4.6, -3.4, 5.2]) {
    const r = Math.sqrt(6.62 ** 2 - x ** 2)
    span(cup, '!#cffbff', [x, -6.68, -r + 0.34], [x, 5.94, -r - 0.21], x === -3.4 ? 0.06 : 0.135)
  }
  for (const s of [-1, 1]) {
    const rim = new T.Mesh(
      new T.TorusGeometry(6.6 + s * 0.21, 0.19, 8, 44),
      new T.MeshLambertMaterial({ color: '#add6ee' }),
    )
    rim.rotation.x = pi / 2
    rim.position.y = s * 8
    cup.add(rim)
  }
  // The overturned tumbler feeds the river, which pools just inside the desk's stitched edge.
  box(spill, water, 0, 0.022, 8, 8.52, 0.109, 103)
  for (const [x, z, radius] of [
    [-2.8, -41, 5.1],
    [0, 59, 5.52],
    [4.32, 58, 2.4],
    [-3.72, 61, 2.67],
    [-6.22, 57, 1.05],
    [5.87, 61, 0.65],
  ]) {
    tube(spill, '#8bebe6', x, 0.083, z, radius, 0.17, 0.96, 32)
    tube(spill, water, x, 0.117, z, radius * 0.91, 0.164, 0.98, 32)
  }
  for (const [x, z, r] of [
    [-3.67, 62, 0.36],
    [2.46, 62.2, 0.33],
    [1.68, 62.8, 0.14],
    [4.8, 59, 0.49],
    [-3.27, -37, 0.66],
  ]) {
    ball(spill, '!#fff8bc', x, 0.209, z, r, 0.044, r * 0.5)
  }
  const ripples = []
  for (let i = 0; i < 42; i++) {
    const z = i * 2.52 - 40
    const radius = 4.389 + random() * 0.81
    if (z < 59) tube(spill, water, 0, 0.039, z, radius, 0.096, 1, 16)
    for (const s of [-1, 1]) {
      const m = box(
        scene,
        i % 3 ? '!#87dfdf' : '!#ffeca4',
        -34 + s * random() * 4,
        0.105,
        z,
        0.49 + random() * 0.87,
        0.024,
        0.153,
      )
      ripples.push(m)
    }
  }
  terrain.push((x, z) => (Math.abs(x + 34) < 4.87 && z >= -43 && z <= 64 ? 0.102 : 0))
  ticks.push((t) => {
    for (let [i, m] of ripples.entries()) {
      m.position.z = -40 + ((i * 0.5 * 2.41 + t * 1.58) % 101)
      m.scale.x = 0.438 + 0.341 * Math.sin(t * 3 + i)
    }
  })
  for (let z = -34; z <= 56; z += 2) {
    if ([-25, 1, 29, 50].some((b) => Math.abs(b - z) < (b === 29 ? 8 : 6))) continue
    for (const s of [-1, 1]) {
      box(spill, '#ffb97a', s * 5, 0.259, z, 0.62, 0.56, 2)
      box(spill, cream, s * 5, 0.578, z, 0.709, 0.16, 2)
      tube(spill, cream, s * 5, 0.92, z, 0.289, 0.89, 0.86, 8)
      if (z % 10 === 0) lamp(-34 + s * 5, z, 3.35, true)
    }
  }
  for (const z of [-25, 29, 50]) {
    const w = z === 29 ? 14 : 9
    const depth = (w - 2.26) / 12
    if (z !== 29) {
      box(spill, '#926268', 0, 0.094, z, 14, 0.264, w)
      for (let i = 0; i < 14; i++)
        for (let j = 0; j < 12; j++) {
          const tone = ['#a57571', '#a57470', '#a07170', '#9f6a66'][(i * 3 + j * j + i * j) % 4]
          box(spill, tone, i - 6.5, 0.227, z + (j - 5.5) * depth, 0.977, 0.014, depth - 0.027)
        }
      terrain.push((x, u) => (Math.abs(x + 34) < 7 && Math.abs(z - u) < w * 0.5 ? 0.237 : 0))
    } else for (const x of [-4, 0, 4]) box(spill, '#ffdb98', x, 0.25, z, 1.48, 0.027, 0.119)
    for (const s of [-1, 1]) {
      // The bank is laid in two-metre sections. Close the remainder at each abutment.
      const edge = z + s * w * 0.5
      const gap = z === 29 ? 1 : z === -25 ? 1.5 : 0.5
      for (const bank of [-1, 1]) {
        const join = edge + s * gap * 0.5
        box(spill, '#ffb97a', bank * 5, 0.259, join, 0.62, 0.56, gap)
        box(spill, cream, bank * 5, 0.578, join, 0.709, 0.16, gap)
        // Sloped end stones continue the footpath down to the crossing.
        const ramp = box(spill, '#fac990', bank * 7.52, 0.114, edge - s * 0.584, 1.086, 0.101, 1.177)
        ramp.rotation.z = -bank * 0.241
        tube(spill, cream, bank * 6.98, 0.437, edge, 0.25, 0.87, 0.95, 12)
      }
      for (let j = 0; j < 10; j++)
        box(spill, '#fac990', j * 1.4 - 6.3, 0.251, z + s * (w * 0.5 - 0.584), 1.375, 0.076, 1.177)
      box(spill, cream, 0, 0.254, z + s * (w * 0.5 - 1.355), 14, 0.02, 0.119)
      box(spill, cream, 0, 0.504, z + s * w * 0.5, 14, 0.739, 0.431)
      box(spill, '#ca7854', 0, 0.769, z + s * w * 0.5, 14, 0.126, 0.468)
      for (let i = -3; i <= 3; i++) tube(spill, cream, i * 2, 0.851, z + s * w * 0.5, 0.34, 1.17, 0.91, 8)
    }
  }
  box(spill, '#ae5726', 0, 0.158, 1, 26, 0.32, 8.6, true)
  box(spill, '#f9c348', 0, 0.285, 1, 25.95, 0.19, 8.57, true)
  box(spill, '#ffdb69', 0, 0.383, 1, 25.76, 0.027, 1.44)
  for (let i = 0; i < 5; i++)
    sign(spill, String(i * 5), -12.5 + i * 5, 0.412, -1.02, 1.17, 0.75, '#f9c348', iron, 0, true)
  for (let i = -25; i <= 25; i++)
    box(spill, iron, i * 0.5, 0.401, -2.62, 0.096, 0.03, i % 5 === 0 ? 1.31 : 0.737)
  sign(spill, '1 : 160', 0, 0.408, 2.71, 5.4, 1.4, '#f9c348', iron, 0, true)
  terrain.push((x, z) => (Math.abs(x + 34) <= 13 && Math.abs(z - 1) < 4.3 ? 0.4 : 0))
}
function circus() {
  place('Circo Massimo', 36, 46)
  const c = group(town, 39, 0.047, 47)
  box(c, '#7f9630', 0, 0, 0, 51, 0.1, 17)
  for (const s of [-1, 1]) {
    tube(c, '#7f9630', s * 25.5, 0, 0, 8.5, 0.1, 1, 32)
    for (let i = 0; i < 23; i++) {
      const q = group(c, s * 25.5, 0, 0)
      q.rotation.y = (pi * i) / 22 + (s > 0 ? 0 : pi)
      box(q, cream, 0, 0.077, 7.96, 1.19, 0.041, 0.19)
    }
    box(c, cream, 0, 0.081, s * 7.96, 51, 0.039, 0.159)
  }
  for (let i = 0; i < 8; i++) box(c, '#95ad37', i * 6 - 21, 0.051, 0, 3, 0.015, 15.46)
  for (let i = 0; i < 28; i++) box(c, '#fdb855', i * 1.5 - 20, 0.084, 0, 0.83, 0.056, 0.16)
  sign(c, 'CIRCO MASSIMO', 0, 0.113, -5, 13, 1.58, '#789039', cream, 0, true)
  terrain.push((x, z) => (Math.abs(x - 39) < 34 && Math.abs(z - 47) < 8.7 ? 0.114 : 0))
  for (let x = 10; x < 76; x += 9) {
    pine(x, 56, 0.61)
    lamp(x - 2, 56, 2.52)
  }
  for (let i = 0; i < 8; i++) prop(12 + 7 * i, 47 + (i % 2 ? 3 : -3), 'cone')
}
function rotunda(x, z, r) {
  const q = group(scene, x, 0, z)
  hideBehind(q, x, z, r * 2, r * 2, 2.45 * r)
  solid(x, z, 1.83 * r, 1.83 * r)
  tube(q, '#da784b', 0, r * 0.574, 0, r, 1.15 * r, 1, 22)
  ball(q, '#72a494', 0, 1.155 * r, 0, r * 0.968, r * 0.784, r * 0.968, true)
  for (const y of [0.23, 1.071, 1.17]) tube(q, cream, 0, y * r, 0, 1.042 * r, 0.267, 1, 22)
  for (let j = 0; j < 20; j++) {
    const u = group(q)
    u.rotation.y = (j * pi) / 10
    box(u, cream, 0, 0.63 * r, r, 0.42, 1.09 * r, 0.371)
    box(u, '!#ffc05a', 0.91, 0.73 * r, r, 0.69, r * 0.45, 0.129)
  }
  tube(q, cream, 0, r * 1.98, 0, r * 0.18, r * 0.37, 1, 8)
  ball(q, '#ffc460', 0, r * 2.24, 0, 0.817)
  bake(q)
}
function book() {
  const g = group(town, -10, 0, 55)
  const angle = 0.21
  box(g, cream, 0, 1.088, 0, 14, 2.21, 10).rotation.z = angle
  box(g, rust, 0, 2.196, 0, 14.46, 0.356, 10.38).rotation.z = angle
  box(g, '#8e3035', 0, 0.13, 0, 14.42, 0.25, 10.38)
  for (const z of [-4.47, 4.47]) box(g, '#ffd64b', 0, 2.405, z, 13.43, 0.068, 0.096).rotation.z = angle
  terrain.push((x, z) => (Math.abs(z - 55) < 5.2 && x >= -17 && x < -3 ? 2.36 + (x + 10) * 0.213 : 0))
  ticks.push(() => {
    if (p.x >= -3.54 && p.x < -3 && Math.abs(p.z - 55) < 5 && p.vx > 5 && p.y < 4.2 && p.vy <= 0)
      p.vy = p.vx * 0.48
  })
}
function desktop() {
  const lamp = group(scene, 80, 0, -66)
  tube(lamp, iron, 0, 1.26, 0, 10, 2.46, 0.79, 24)
  span(lamp, '#48516b', [0, 0, 0], [18, 43, 0], 1.18)
  span(lamp, iron, [18, 43, 0], [-13, 56, 4], 1.41)
  ball(lamp, '#ffac49', 18, 43, 0, 2.83)
  tube(lamp, '#d33e32', -13, 50, 4, 10.71, 12, 0.21, 24)
  tube(lamp, '!#ffe48e', -13, 44, 4, 10, 0.5, 1, 24)
  glow(lamp, -13, 41, 4, 34, '#ffc44d')
  hideBehind(lamp, 80, -66, 46, 22, 57)
  // A window past the back edge and a painted silhouette of the skyline.
  const wall = group(scene, 0, -8, -103)
  box(wall, '#803547', 0, 25, -13, 810, 950, 10)
  for (let i = 0; i < 17; i++) box(wall, '!#ff995f', -128, 3 + i * 5, -4, 120, 5.28, 0.97)
  ball(wall, '!#fff193', -128, 27, -2, 14, 14, 2, true)
  glow(wall, -128, 27, 0.74, 71)
  for (let i = 0; i < 16; i++) {
    const h = 7 + random() * 15
    box(wall, '#793f61', -184 + 7.61 * i, h * 0.5, -0.621, 8, h, 2)
  }
  for (const x of [-190, -129, -68]) box(wall, iron, x, 41, 3, 4, 86, 6)
  for (const y of [0, 45, 85]) box(wall, iron, -129, y, 3, 126, 4, 6)
  wall.visible = false
  ticks.push(() => {
    wall.visible = state.intro < 1 || state.ending > 0
  })
  bake(wall)
}
function aqueduct() {
  const brick = '#b44c38'
  const ochre = '#d87545'
  garden(54, -47, 27, 13)
  for (let i = 0; i <= 3; i++) {
    const x = 38.5 + i * 9.3
    const pier = group(scene, x, 0, -46)
    pier.scale.x = 9.3 / 10.6
    solid(x, -46, 2.4, 2.6)
    hideBehind(pier, x, -46, i === 3 ? 4 : 14, 3, 11)
    box(pier, brick, 0, 3.21, 0, 2.2, 6.42, 2.5)
    for (const y of [0.51, 4.82, 5.78])
      box(pier, y > 1 ? ochre : cream, 0, y, 0, 2.58, y > 1 ? 0.34 : 1, 2.82, true)
    for (let k = 0; k < 8; k++)
      box(pier, ochre, 0.68 * Math.cos(5 * k), 1.35 + k * 0.44, 1.25, 0.69, 0.25, 0.04)
    if (i < 3) {
      for (let j = 0; j < 15; j++) {
        const a = (pi * (j + 0.5)) / 15
        const dy = Math.sin(a) * 4.64
        const x = 5.3 + Math.cos(a) * 4.64
        const block = box(pier, j % 2 ? ochre : '#e4894c', x, 5.9 + dy, 0, 1.09, 1.08, 2.46)
        block.rotation.z = a
        if (j > 1 && j < 13) box(pier, brick, x, 8.48 + dy / 2, 0, 1.08, 5.17 - dy, 2.18)
      }
      box(pier, brick, 5.3, 11.27, 0, 10.6, 0.68, 2.33)
      box(pier, cream, 5.3, 11.74, 0, 10.6, 0.28, 2.51)
      if (i !== 1) leaves(pier, 5.34, 11.91, 0, 8, 1.1)
    }
    bake(pier)
  }
  for (const x of [44, 54, 65]) lamp(x, -39)
  pine(62, -54, 0.95)
  pine(46, -52, 0.68)
}
function catWalk() {
  // Dusty paw prints point across the square to the first step of the giant cat.
  for (let i = 0; i < 6; i++) {
    const print = group(town, -91 + i * 3.4, 0.031, -23 + (i % 2) * 2.1)
    print.rotation.y = 1.44 + Math.sin(i) * 0.18
    tube(print, '#b46658', 0, 0, 0, 0.51, 0.023, 1, 10)
    for (let j = 0; j < 4; j++)
      tube(print, '#b46658', (j - 1.5) * 0.381, 0, 0.81 - 0.12 * (j - 1.5) ** 2, 0.177, 0.024, 1, 9)
  }
  garden(-77.5, -25.1, 6.6, 2.1)
  lamp(-74.23, -25.6)
}
export function desk() {
  tiber()
  circus()
  book()
  desktop()
  aqueduct()
  catWalk()
  rotunda(34, -27, 6.1)
  rotunda(-20, 44, 5.3)
  house(-12, -32, 14, 9, 7, '#eb6950', 'PIZZA')
  house(10, -32, 11, 9, 6.8, '#feb645')
  house(34, 9, 11, 10, 7.32, '#d95f3a', 'GELATO')
  house(55, 13, 14, 9, 6.1, '#ffb452')
  house(-3, 45, 9, 9, 5.83, '#fc9136')
  house(82, -23, 10, 8, 8.12, '#f6b26f')
  tables(34, 16)
  for (const [x, z] of [
    [-21, -28],
    [19, -27],
    [38, -14],
    [27, -5],
    [26, 16],
    [47, 14],
    [63, 7],
    [64, 17],
    [-12, 39],
    [35, -37],
    [112, -26],
    [76, -7],
    [-67, -37],
    [-111, 51],
  ])
    pine(x, z, 0.83)
  for (const x of [-24, 1, 25, 48, 69, 101]) {
    lamp(x, 36.73)
    if (x !== -24) lamp(x - 4, 21)
  }
  for (const [x, z, w, d] of [
    [34, 1, 10, 2.46],
    [4, -25, 19, 3],
    [59, 5, 12, 2],
    [77, -16, 3, 10],
    [109, 38, 12, 2],
    [-7, 39, 9, 2],
    [-80, -14, 3, 17],
    [72, -1, 3, 12],
  ])
    garden(x, z, w, d)
  for (const [x, z, k] of [
    [28, 18, 'stall'],
    [44, 18, 'stall'],
    [34, 19, 'urn'],
    [42, 16, 'pot'],
    [-86, 4, 'gate'],
    [65, 35, 'wall'],
    [-50, 2, 'crate'],
    [30, -19, 'wall'],
    [-20, -21, 'urn'],
    [-18, -20, 'cone'],
    [-10, -24, 'letter'],
    [8, -24, 'bin'],
    [34, -5, 'stall'],
    [-62, -31, 'gate'],
    [68, 17, 'pot'],
    [77, 4, 'bin'],
    [-107, 2, 'crate'],
    [-95, 2, 'urn'],
  ])
    prop(x, z, k)
}
