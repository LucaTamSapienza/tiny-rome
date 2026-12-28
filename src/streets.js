import { T, box, ball, tube, group, span, random, pi } from './toys.js'
import { town, scene, glow, shade, sign, ticks, bake } from './set.js'
import { solid } from './ride.js'
import { lamp, garden, pot, leaves, pine, house, tables, awning } from './rome.js'
import { prop } from './break.js'
import { classroom } from './fax.js'
import { tram } from './tram.js'

const ivory = '#ffe1a1',
  red = '#dc432e',
  green = '#176052',
  wine = '#6c3540',
  iron = '#342736',
  yellow = '#ffc642'

function tower(x, z) {
  const g = group(town, x, 0, z)
  solid(x, z, 5.1, 5.1)
  shade(town, x, z, 12)
  box(g, '#d57242', 0, 4.52, 0, 5, 9.04, 5)
  for (const y of [0.35, 3.8, 8.52, 9.3, 12.88, 13.23]) box(g, ivory, 0, y, 0, 5.45, 0.242, 5.45)
  for (let i = 0; i < 4; i++) {
    const wall = group(g)
    wall.rotation.y = (i * pi) / 2
    box(wall, ivory, 2.4, 6.52, 2.4, 0.51, 12.78, 0.51)
    for (const s of [-1, 1]) {
      const x = s * 1.04
      tube(wall, ivory, x, 10.64, 2.37, 0.19, 2.59)
      box(wall, '#98432f', x, 12.61, 2.35, 2.28, 0.6, 0.35)
      for (let j = 0; j < 9; j++) {
        const a = (pi * (j + 0.5)) / 9
        box(
          wall,
          j % 2 ? '#f2ac6b' : ivory,
          x + 0.921 * Math.cos(a),
          11.35 + 0.921 * Math.sin(a),
          2.441,
          0.37,
          0.38,
          0.43,
        ).rotation.z = a
      }
    }
    tube(wall, wine, 0, 6.12, 2.52, 1.756, 0.38, 1, 24).rotation.x = pi / 2
    tube(wall, '!#ffe096', 0, 6.12, 2.726, 1.54, 0.12, 1, 24).rotation.x = pi / 2
    for (let k = 0; k < 12; k++) {
      const mark = group(wall, 0, 6.12, 2.813)
      mark.rotation.z = (k * pi) / 6
      box(mark, wine, 0, 1.282, 0, 0.089, k % 3 ? 0.18 : 0.37, 0.081)
    }
    span(wall, wine, [0, 6.12, 2.88], [-0.65, 6.54, 2.88], 0.098)
    span(wall, wine, [0, 6.12, 2.88], [0.97, 6.62, 2.88], 0.064)
    box(wall, green, 0, 1.61, 2.511, 1.97, 3.21, 0.17, true)
    for (let j = 0; j < 7; j++) box(wall, ivory, j * 0.394 - 1.165, 3.57, 2.71, 0.211, 0.33, 0.41)
  }
  tube(g, '#ce7632', 0, 11.27, 0, 1.1, 1.87, 0.47)
  ball(g, iron, 0, 10.34, 0, 0.35)
  tube(g, '#3b8376', 0, 15, 0, 3.97, 3.5, 0.16, 4).rotation.y = pi / 4
  tube(g, ivory, 0, 16.9, 0, 0.16, 1.86)
  ball(g, yellow, 0, 17.92, 0, 0.38)
  glow(g, 0, 10.7, 1.6, 6)
}

function parasol(x, z, color) {
  const g = group(town, x, 0, z)
  shade(g, 0, 0, 5)
  tube(g, iron, 0, 1.52, 0, 0.051, 3.13)
  tube(g, wine, 0, 0.09, 0, 0.57, 0.18, 0.84)
  for (let i = 0; i < 12; i++) {
    const a = group(g)
    a.rotation.y = (i * pi) / 6
    ball(a, i % 2 ? ivory : color, 0, 2.89, 0.931, 0.531, 0.18, 1.12, true).rotation.x = 0.36
    ball(a, i % 2 ? ivory : color, 0, 2.48, 1.779, 0.473, 0.284, 0.21)
  }
  ball(g, ivory, 0, 3.31, 0, 0.18)
}

function fruit(x, z, color) {
  const g = group(town, x, 0, z)
  solid(x, z, 4.6, 1.95)
  shade(g, 0, 0, 8.6, 4)
  for (const s of [-1, 1]) {
    box(g, '#994e32', s * 2.15, 1.48, -0.6, 0.139, 2.94, 0.131)
    tube(g, iron, s * 2.21, 0.476, 0, 0.48, 0.22, 1, 12).rotation.z = pi / 2
    tube(g, ivory, s * 2.36, 0.476, 0, 0.216, 0.13, 1, 12).rotation.z = pi / 2
  }
  box(g, '#cf6633', 0, 0.76, 0, 4.47, 0.74, 1.82, true)
  awning(g, 0, 3.02, 0, 5.21, color)
  for (let i = -1; i <= 1; i++) {
    const bin = group(g, i * 1.438, 1.17, 0)
    bin.rotation.x = 0.24
    box(bin, '#ffc079', 0, 0, 0, 1.38, 0.26, 1.96)
    box(bin, '#7b4032', 0, 0.138, 0, 1.231, 0.04, 1.82)
    for (let j = 0; j < 20; j++) {
      const x = ((j % 4) - 1.5) * 0.303,
        z = (Math.floor(j / 4) - 2) * 0.34
      ball(bin, [red, '#c7cd29', '#ff9728'][i + 1], x, 0.298, z, 0.18, 0.19, 0.168)
      if (j % 3 === 0) ball(bin, green, x, 0.457, z - 0.04, 0.081, 0.072, 0.089)
    }
  }
}

function bistro(x, z, name, color) {
  const g = group(town, x, 0, z)
  awning(g, 0, 3.05, 0, 6.06, color)
  sign(g, name, 0, 3.47, -0.82, 3.92, 0.76, color, ivory)
  for (const s of [-1, 1]) {
    pot(g, s * 2.96, 0, 1.03, 1.09)
    const board = group(g, s * 2.42, 0, 1.17)
    board.rotation.y = -s * 0.39
    for (const j of [-1, 1])
      box(board, '#af5a2a', 0, 0.64, j * 0.17, 0.76, 1.25, 0.12, true).rotation.x = -j * 0.28
    box(board, green, 0, 0.64, 0.24, 0.63, 1.056, 0.088).rotation.x = -0.28
    for (let k = 0; k < 5; k++)
      box(board, ivory, 0, 0.95 - k * 0.139, 0.212 + k * 0.04, k % 2 ? 0.37 : 0.469, 0.042, 0.044)
  }
}

const rim = new T.TorusGeometry(0.416, 0.052, 6, 16)
function bicycle(x, z, yaw) {
  const bike = group(town, x, 0, z)
  bike.rotation.y = yaw
  bike.rotation.x = -0.1
  for (const s of [-1, 1]) {
    const wheel = new T.Mesh(rim, new T.MeshLambertMaterial({ color: iron }))
    wheel.position.set(0.785 * s, 0.442, 0)
    bike.add(wheel)
    for (let i = 0; i < 5; i++)
      box(bike, ivory, s * 0.785, 0.442, 0, 0.017, 0.823, 0.029).rotation.z = (i * pi) / 5
    span(bike, green, [s * 0.785, 0.442, 0], [0.01, 0.421, 0], 0.045)
    span(bike, green, [s * 0.785, 0.442, 0], [s * 0.38, 1.11, 0], 0.041)
    span(bike, green, [0.01, 0.42, 0], [s * 0.38, 1.11, 0], 0.039)
  }
  box(bike, green, 0, 1.11, 0, 0.82, 0.072, 0.077)
  box(bike, iron, -0.38, 1.18, 0, 0.37, 0.079, 0.256, true)
  span(bike, iron, [0.38, 1.11, 0], [0.59, 1.39, 0], 0.044)
  box(bike, iron, 0.59, 1.39, 0, 0.062, 0.071, 0.586)
  box(bike, '#b47547', 0.834, 1.13, 0, 0.489, 0.38, 0.448, true)
  leaves(bike, 0.834, 1.36, 0, 8, 0.258, true)
}

function garland(x, z, endX, endZ, h) {
  if (z < -34)
    for (const [u, v] of [
      [x, z],
      [endX, endZ],
    ]) {
      tube(town, iron, u, h / 2, v, 0.093, h + 0.24)
      ball(town, yellow, u, h + 0.12, v, 0.19)
    }
  const at = (t) => [x + (endX - x) * t, h - 1.26 * Math.sin(t * pi), z + (endZ - z) * t]
  for (let i = 0; i < 15; i++) {
    const a = at(i / 15)
    span(town, iron, a, at((i + 1) / 15), 0.023)
    if (i === 0) continue
    ball(town, i % 3 ? '!#ffde69' : '!#fff4bf', a[0], a[1] - 0.114, a[2], 0.109, 0.168, 0.109)
    if (i % 2) glow(town, ...a, 1.27, '#ff912a', 0.67)
  }
}

function districtLife() {
  for (const [x, z] of [
    [-111, -6],
    [-85, -7],
    [-102, -14],
    [-71, 6],
    [-57, 7],
    [27, -27],
    [43, 8],
    [66, -34],
    [88, -29],
    [108, -35],
    [70, 41],
    [4, 49],
    [113, 3],
    [-59, 50],
    [-111, 41],
    [-25, 12],
    [-42, 45],
  ]) {
    pine(x, z, 0.81 + random() * 0.29)
    if (z < 0 || x > 0) lamp(x + 1.6, z + 1, 3)
  }
  for (const [x, z, h] of [
    [-112, 17, 5.1],
    [-100, -15, 6.3],
    [-97, -14, 5.4],
    [-49, 20, 5.2],
    [32, -37, 6.3],
    [29, -36, 5.9],
    [69, -25, 6.6],
    [70, -22, 5.5],
    [74, -26, 5],
    [92, -23, 6],
    [-23, 38, 5.8],
    [-15, 40, 4.8],
    [5, 56, 4.8],
    [7, 56, 5.4],
  ]) {
    tube(town, '#744135', x, 0.9, z, 0.168, 1.8)
    ball(town, '#226149', x, h * 0.59, z, 0.957, h * 0.46, 0.851)
    ball(town, '#467537', x - 0.29, h * 0.747, z + 0.071, 0.67, h * 0.48, 0.744)
    shade(town, x, z, 3.83)
  }
  for (const row of [
    [-60, 15, 0.31],
    [-76.2, 20.72, -0.34],
    [-92, 40, 0.44],
    [-99, 11, 1.54],
    [-44, 40, 0],
    [46, -2, 0],
    [64, -1, -0.17],
    [32, -18, 0.4],
    [103, 4, 0.2],
    [73, 21, -0.19],
    [37, 20, 0.14],
    [11, -24, 0.06],
    [81, 40, 0.21],
  ])
    bicycle(...row)
  for (const row of [
    [-90, 14, -100, 14, 6.4],
    [-65.6, 17, -57, 16, 5.68],
    [-64, 46, -56, 46, 5.21],
    [-6, -32, 5, -32, 6.39],
    [39, 12, 49, 12, 5.3],
    [76, -36, 108, -36, 6.6],
    [89, -40, 89, -28, 6.43],
    [93, 46, 101, 46, 5.4],
  ])
    garland(...row)
  bistro(-70, 20, 'PANINI', green)
  bistro(-53, 20, 'LIBRI', wine)
  bistro(-70, 53.42, 'PASTA', red)
  bistro(55, 18.47, 'FIORI', green)
  bistro(108, 17, 'PANE', red)
  for (const [x, z, c] of [
    [-103.8, 20.88, red],
    [-108.52, 20.72, red],
    [30.94, 15.77, yellow],
    [37.18, 15.78, yellow],
    [84, -32, green],
    [92, -33, red],
    [-22, -31, green],
    [-5, -25, red],
  ])
    parasol(x, z, c)
}

// The market lives beyond the workshop, with a second route around its back.
export function streets() {
  tram()
  house(78, -43, 10, 9, 7.88, '#e56b40', 'CAFFÈ')
  house(91, -43, 10, 9, 6.2, '#e89351')
  house(105, -43, 12, 9, 8.61, '#ffa744')
  classroom()
  house(-55, -49, 12, 9, 7.13, '#ec904a')
  house(-69, -50, 10, 8, 7.8, '#da5e47')
  tower(66, -43)
  tower(-76, -10)
  fruit(78, -32, red)
  fruit(88, -31, green)
  fruit(102, -32, '#dd7e2a')
  tables(108, -32)
  garden(49.5, -26, 10, 2.4)
  garden(98, -25, 11, 2.1)
  garden(-88, -5, 2.3, 8.1)
  garden(111, 51, 8, 2.2)
  garden(-25, 5, 2, 15)
  garden(-45, 46, 2, 13)
  garden(-65, -42, 15, 2.2)
  for (const row of [
    [-69, -40, 'crate'],
    [-104, -6, 'pot'],
    [-97, -12, 'urn'],
    [-84, -9, 'stall'],
    [-24, -14, 'crate'],
    [76, -25, 'bin'],
    [83, -32, 'crate'],
    [96, -35, 'pot'],
    [99, -30, 'urn'],
    [42, -26, 'gate'],
    [61, 20, 'pot'],
    [105, 35, 'gate'],
    [-54, 40, 'letter'],
    [-92, 37, 'crate'],
  ])
    prop(...row)
  districtLife()
  sidewalk()
  laundry()
}

function laundry() {
  const sheets = []
  for (const [x, z, len, h] of [
    [-89, 45, 14, 5.87],
    [-80, 10, 6, 5.96],
    [62, 11, 11, 5.6],
    [-61, -48, 5, 5.11],
    [86, -20, 10, 6.17],
  ]) {
    if (!len) continue
    for (let i = 0; i < len; i++) {
      const sag = (k) => h - 0.57 * Math.sin((pi * k) / len)
      span(town, wine, [x + i, sag(i), z], [x + i + 1, sag(i + 1), z], 0.025)
      if (!i || i % 4 === 0) continue
      const g = group(scene, x + i, sag(i), z)
      const color = [ivory, '#6cc5ce', '#ff8144', red][i % 4]
      box(g, color, 0, -0.52, 0, 0.746, 1.05, 0.062, true)
      if (i % 2) box(g, color, 0, -0.25, 0, 1.08, 0.38, 0.064, true)
      for (const s of [-1, 1]) box(g, '#ae5831', s * 0.247, -0.012, 0, 0.064, 0.193, 0.103)
      if (i % 3 === 0) box(g, ivory, 0, -0.44, 0, 0.753, 0.166, 0.074)
      bake(g)
      sheets.push(g)
    }
  }
  ticks.push((t) => {
    for (const g of sheets) g.rotation.x = 0.14 + 0.25 * Math.sin(t * 2.2 + g.position.x * 0.56)
  })
}

function sidewalk() {
  for (const [x, z] of [
    [-80, 20],
    [-90, 20],
    [-66, 19],
    [-100.6, 18],
    [-48, 19],
    [-47, 52],
    [49, 17],
    [81, 19],
    [38, 14],
    [107, -22],
    [-7, -27],
  ]) {
    const g = group(town, x, 0, z)
    for (let i = 0; i < 11; i++) {
      const bend = 0.26 * Math.sin(i * 0.75)
      leaves(g, bend, 0.36 + i * 0.51, 0.26, 7, 0.494 + 0.134 * Math.sin(i), i % 2 === 0)
      if (i > 7) leaves(g, bend - (i - 7) * 0.43, 4.78, 0.41, 9, 0.62, true)
    }
    glow(g, 0.186, 2.4, 0.74, 2.98, '#ff9947', 0.36)
  }
  for (const x of [-111, -93, -85, -68, -46, -22, -9, 11, 33, 51, 75, 97, 111]) {
    const z = x % 2 ? 34.236 : 23.17
    const cover = group(town, x, 0.023, z)
    tube(cover, '#e1a674', 0, 0, 0, 0.733, 0.021, 1, 16)
    tube(cover, '#805357', 0, 0.014, 0, 0.653, 0.019, 1, 16)
    for (let j = -2; j <= 2; j++) {
      box(cover, '#523d49', 0, 0.032, j * 0.2, 1.016 - 0.12 * Math.abs(j), 0.02, 0.087)
    }
    for (const s of [-1, 1]) {
      const drain = group(town, x + 0.95, 0.024, 29 + 6.6 * s)
      box(drain, '#995351', 0, 0, 0, 1.09, 0.017, 0.456)
      for (let j = -2; j <= 2; j++) box(drain, wine, j * 0.172, 0.012, 0, 0.116, 0.017, 0.377)
    }
  }
  for (const [x, z] of [
    [-73, 38],
    [76, -13],
    [76, 37],
    [98, -37],
    [-113, 22],
    [38, 21],
    [-48, 7],
  ]) {
    const post = group(town, x, 0, z)
    tube(post, iron, 0, 1.54, 0, 0.067, 3.072)
    box(post, ivory, 0, 2.68, 0, 1.09, 1.13, 0.147, true)
    sign(post, 'P', 0, 2.68, 0.083, 0.977, 1.02, '#215477')
    box(post, ivory, 0, 1.88, 0, 0.947, 0.232, 0.14)
  }
}
