import { T, box, ball, tube, group, span, random, pi } from './toys.js'
import { scene, town, hideBehind, bake, canvasMap, sign, shade, glow, terrain, place } from './set.js'
import { solid } from './ride.js'
const cream = '#ffe2ad',
  wine = '#55223a',
  dark = '#312338',
  roof = '#c34a31',
  leaf = '#5b8a36',
  fern = '#277151'
const pick = (a) => a[Math.floor(random() * a.length)]
export function lamp(x, z, h = 3.35, onWater = false) {
  const g = group(town, x, 0, z)
  tube(g, dark, 0, h * 0.5, 0, 0.071, h)
  tube(g, dark, 0, 0.33, 0, 0.19, 0.68, 0.78)
  tube(g, dark, 0, h, 0, 0.24, 0.14)
  tube(g, '!#ffed91', 0, h + 0.31, 0, 0.17, 0.51, 1.4, 6)
  tube(g, dark, 0, h + 0.695, 0, 0.362, 0.28, 0.16, 6)
  for (let s of [-1, 1]) box(g, dark, s * 0.15, h + 0.32, 0.14, 0.035, 0.61, 0.038)
  ball(g, dark, 0, h + 0.88, 0, 0.081)
  glow(g, 0, h + 0.35, 0, onWater ? 2.36 : 2.95, '#ffb03d', onWater ? 0.31 : 0.6)
  shade(g, 0, 0, 1.4)
  if (!onWater) glow(g, 0, 0.225, 0, 6, '#ffb03d', 0.54, true)
}
export function leaves(g, x, y, z, n, r, bloom = false) {
  for (let i = 0; i < n; i++) {
    let a = i * 2.39,
      b = Math.sqrt(i / n)
    ball(
      g,
      bloom && i % 3
        ? pick(['#ff354c', '#f8346c', '#ff7792'])
        : pick(['#bdc339', leaf, '#34703d', '#779d24']),
      x + Math.sin(a) * r * b,
      y + (1 - b) * r * 0.34,
      z + Math.cos(a) * r * b,
      r * 0.51,
      r * 0.43,
      r * 0.46,
    )
  }
}
export function pot(g, x, y, z, size = 1) {
  const q = group(g, x, y, z)
  q.scale.setScalar(size)
  tube(q, '#da5a2e', 0, 0.336, 0, 0.31, 0.67, 1.42)
  tube(q, '#f88446', 0, 0.67, 0, 0.495, 0.133)
  tube(q, '#512735', 0, 0.751, 0, 0.408, 0.033)
  leaves(q, 0, 0.977, 0, 8, 0.453)
  return q
}
export function pine(x, z, s = 1) {
  const g = group(scene, x, 0, z)
  hideBehind(g, x, z, 5 * s, 5 * s, 7.2 * s)
  g.scale.setScalar(s)
  shade(g, 0, 0, 4)
  tube(g, '#81402d', 0, 2.16, 0, 0.31, 4.32, 0.48, 7)
  for (let i = 0; i < 6; i++) {
    const a = 2.4 * i,
      r = i ? 1.64 : 0,
      dx = r * Math.sin(a),
      dz = r * Math.cos(a),
      y = i ? 5.4 + random() * 0.7 : 6.37
    span(g, '#753430', [0, 3.55, 0], [dx, y, dz], 0.139)
    ball(g, pick(['#799a2e', '#5b812c', '#92a82b']), dx, y, dz, 2.04, 1.12, 1.9)
  }
  leaves(g, 0, 0.2, 0, 6, 0.83)
  bake(g)
}
export function awning(g, x, y, z, w, c = '#db3830') {
  for (let i = 0; i < 9; i++) {
    const xx = x + w * ((i + 0.5) / 9 - 0.5),
      color = i % 2 ? cream : c
    box(g, color, xx, y, z, w / 9 + 0.008, 0.107, 1.85).rotation.x = 0.255
    ball(g, color, xx, y - 0.234, z + 0.873, w / 17.8, 0.26, 0.119)
  }
}
export function house(x, z, w, d, h, c, name) {
  const g = group(scene, x, 0, z)
  hideBehind(g, x, z, w + 1, d + 1, h + 1.6)
  solid(x, z, w, d)
  const floors = h > 7 ? 3 : 2
  shade(town, x, z, w * 1.9, d * 1.9)
  box(g, c, 0, h * 0.5, 0, w, h, d)
  box(g, '#ecae7a', 0, 0.391, 0, w + 0.28, 0.795, d + 0.28)
  for (let i = 1; i <= floors; i++) box(g, cream, 0, (h * i) / floors - 0.11, 0, w + 0.37, 0.225, d + 0.37)
  for (const s of [-1, 1]) {
    const top = group(g, 0, h + 0.6, s * d * 0.254)
    top.rotation.x = s * 0.198
    box(top, roof, 0, 0, 0, w + 0.82, 0.31, d * 0.556)
    for (let i = 0; i < w * 2.7; i++)
      box(top, i % 3 ? '#df5933' : '#e86b43', i * 0.37 - w / 2 - 0.155, 0.144, 0, 0.145, 0.105, d * 0.55)
  }
  box(g, '#fc7c42', 0, h + 1.16, 0, w + 1, 0.322, 0.389, true)
  box(g, '#b63c2b', w * 0.3, h + 1.12, -0.75, 0.9, 1.39, 0.94)
  box(g, cream, w * 0.3, h + 1.8, -0.75, 1.07, 0.19, 1.12)
  if (x % 3) {
    const deck = group(g, 0, h + 1.19, 0)
    box(deck, cream, 0, 0, 0, w * 0.5, 0.35, d * 0.56)
    box(deck, '#e3a165', 0, 0.21, 0, w * 0.46, 0.095, d * 0.525)
    for (let j = -1; j <= 1; j++) pot(deck, j * 1.35, 0.24, -1.7, 0.85)
    if (x % 2) awning(deck, 0, 1.75, 0, w * 0.45, fern)
    if (x % 2) for (const s of [-1, 1]) tube(deck, dark, s * w * 0.197, 0.86, -0.57, 0.051, 1.96)
  }
  for (let k = 0; k < 4; k++) {
    const wall = group(g)
    wall.rotation.y = (k * pi) / 2
    const length = k % 2 ? d : w,
      f = (k % 2 ? w : d) * 0.5,
      n = Math.max(2, Math.floor(length / 2.87))
    for (let i = 0; i < n; i++)
      for (let j = 0; j < floors; j++) {
        const u = ((i + 0.5 - n / 2) * length) / n,
          y = ((j + 0.52) * h) / floors
        if (!j && i === Math.floor(n / 2)) {
          box(wall, fern, u, 1.13, f + 0.07, 1.62, 2.26, 0.19, true)
          box(wall, wine, u, 1.16, f + 0.16, 0.047, 2.27, 0.05)
          ball(wall, '#ffb64f', u + 0.263, 1.17, f + 0.209, 0.088)
          if (!k && name) {
            awning(wall, u, 2.62, f + 1, 4.3)
            sign(wall, name, u, 3.08, f + 0.125, 3, 0.69)
          }
          continue
        }
        box(wall, wine, u, y, f + 0.035, 1.15, 1.717, 0.116)
        box(wall, random() < 0.76 ? '!#ffbd50' : '#693841', u, y, f + 0.105, 0.943, 1.536, 0.062)
        box(wall, wine, u, y, f + 0.15, 0.073, 1.58, 0.055)
        box(wall, wine, u, y + 0.174, f + 0.15, 1, 0.088, 0.055)
        for (const s of [-1, 1]) {
          box(wall, fern, u + s * 0.826, y, f + 0.098, 0.461, 1.733, 0.119)
          for (let l = -2; l <= 2; l++)
            box(wall, '#174637', u + s * 0.826, y + l * 0.25, f + 0.16, 0.34, 0.071, 0.036)
        }
        box(wall, cream, u, y - 0.867, f + 0.115, 1.42, 0.155, 0.48)
        if (j && random() > 0.48) {
          box(wall, roof, u, y - 0.67, f + 0.315, 1.12, 0.286, 0.357)
          leaves(wall, u, y - 0.436, f + 0.373, 10, 0.482, true)
        }
      }
  }
  for (const s of [-1, 1]) pot(g, w * 0.442 * s, 0, d * 0.5 + 0.71, 1.16)
  bake(g)
}
function paving() {
  const map = canvasMap(1024, 1024, (c, w, h) => {
    c.fillStyle = '#b87369'
    c.fillRect(0, 0, w, h)
    for (let y = 0; y < 40; y++)
      for (let x = -1; x < 32; x++) {
        let u = (x + (y % 2) * 0.5) * 32,
          v = y * 25.6
        c.fillStyle = 'hsl(' + (10 + random() * 5) + ' 40% ' + (63 + random() * 8) + '%)'
        c.beginPath()
        c.roundRect(u, v, 31.4, 25.15, 4)
        c.fill()
        c.fillStyle = '#ffc48655'
        c.fillRect(u + 4, v + 1, 23, 1.3)
      }
  })
  map.wrapS = map.wrapT = T.RepeatWrapping
  map.repeat.set(16, 8)
  map.anisotropy = 4
  const road = new T.MeshLambertMaterial({ map })
  const m = box(scene, road, 0, -0.055, 0, 232, 0.111, 116)
  m.castShadow = false
  streets(map)
  for (let x = -114; x <= 114; x += 4) {
    for (const z of [21.96, 36.04]) box(town, cream, x, 0.014, z, 3.95, 0.027, 0.169)
    box(town, '#ffdb98', x, 0.014, 29, 1.48, 0.027, 0.119)
  }
  for (let x of [-97, -70, -26, 26, 82]) {
    for (let i = -5; i < 6; i++) box(town, '#ffd9a3', x, 0.018, 29 + i * 1.14, 2.18, 0.027, 0.479)
  }
  for (let i = 0; i < 2000; i++) {
    const x = random() * 228 - 114,
      z = random() * 112 - 56
    box(
      town,
      pick(['#fa935e', '#ee705f', '#ffc449', '#f2a270']),
      x,
      0.024,
      z,
      0.139,
      0.032,
      0.121,
    ).rotation.y = x
  }
}
export function district() {
  box(scene, '#be6243', 0, -2.62, 0, 256, 5.08, 144)
  for (let i = 0; i < 24; i++)
    box(town, pick(['#c56d47', '#ce7655', '#d88251']), 0, -0.116, 6 * i - 69, 255.98, 0.148, 5.976)
  paving()
  for (const s of [-1, 1]) {
    for (let i = -124; i < 128; i += 4)
      box(town, '#ffb643', i, -0.032, s * 69, 2.4, 0.043, 0.6).rotation.y = 0.26
    for (let i = -68; i < 70; i += 4)
      box(town, '#ffb643', s * 125, -0.032, i, 0.6, 0.043, 2.4).rotation.y = 0.26
  }
  place('Casa', -80, 26, 0)
  house(-85, 15, 12, 10, 7.56, '#ffa845', 'CASA')
  house(-70, 14, 9, 10, 6.42, '#ed8152')
  house(-106, 12, 11, 12, 8.48, '#ec7451', 'BAR')
  house(-53, 14, 10, 10, 6.66, '#ffb654')
  house(-96, 46, 12, 10, 6.88, '#e56f4c')
  house(-70, 47, 10, 11, 6.51, '#f8934a')
  house(-51, 47, 10, 10, 6.45, '#fbba63')
  for (const x of [-110, -96, -77, -63, -48]) {
    lamp(x, 21.14)
    lamp(x - 2, 36.9)
  }
  for (const [x, z] of [
    [-90, 21],
    [-95, 14],
    [-60, 20],
    [-78, 40],
    [-99, 37],
    [-113, 36],
    [-102, -9],
    [-111, -14],
  ])
    pine(x, z)
  for (let i = 0; i < 11; i++) {
    const x = -79 + i * 0.53
    span(
      town,
      dark,
      [x, 5.36 + 0.027 * (i - 5) ** 2, 18.99],
      [x + 0.54, 5.36 + 0.027 * (i - 4) ** 2, 18.99],
      0.022,
    )
    if (i % 2 === 0)
      box(
        town,
        pick(['#fff1c8', '#f56d74', '#81bbca']),
        x,
        4.8 + 0.027 * (i - 5) ** 2,
        19,
        0.78,
        1.28,
        0.074,
      ).rotation.z = 0.095
  }
  for (let i = 0; i < 34; i++) {
    const x = -86 + random() * 14,
      z = 20 + random() * 12
    box(town, pick(['#ffd462', '#e85759', '#fff9bc']), x, 0.045, z, 0.115, 0.016, 0.088).rotation.y = x
  }
  box(town, '#a4b747', -101, 0.006, -8, 31, 0.044, 23, true)
  for (let i = 0; i < 210; i++) {
    const x = -115 + random() * 28,
      z = -18 + random() * 21
    tube(town, '#c7ce46', x, 0.16, z, 0.073, 0.27, 0, 4).rotation.z = random() - 0.5
  }
  // A postage-stamp fountain with a ring of travertine.
  const f = group(town, -95, 5e-2, 5)
  tube(f, '#f8cea1', 0, 0.288, 0, 2.92, 0.58, 1, 16)
  tube(f, '#3fbabd', 0, 0.606, 0, 2.662, 0.074, 1, 16)
  tube(f, cream, 0, 1.23, 0, 0.482, 1.68, 0.56)
  tube(f, cream, 0, 1.876, 0, 0.442, 0.42, 3.5)
  ball(f, '#61dfed', 0, 2.17, 0, 0.54, 0.42, 0.56)
  solid(-95, 5, 4.5, 4.5)
  for (let i = 0; i < 12; i++) {
    const a = group(f)
    a.rotation.y = (pi * i) / 6
    span(a, '#61d5e0', [0, 2, 1.37], [0, 0.58, 1.94], 0.06)
  }
  const card = group(scene, -101, 0, -20)
  card.scale.setScalar(1.5)
  card.rotation.z = 0.065
  box(card, '#214945', 0, 5, 0, 32, 10, 0.72, true)
  for (let i = 0; i < 26; i++) box(card, '#eeba46', -14 + i * 0.99, 0.28, 0.397, 0.74, 0.58, 0.055)
  for (let i = -1; i <= 1; i++) {
    tube(card, '#2b2235', i * 9, 5.43, 0.68, 4.18, 0.58, 1, 24).rotation.x = pi / 2
    for (let j = 0; j < 9; j++) {
      const v = group(card, i * 9, 5.43, 1)
      v.rotation.z = (j * pi) / 4.5
      box(v, '#595369', 1.98, 0, 0, 3.13, 1.08, 0.2, true).rotation.z = 0.36
    }
    tube(card, '#97919a', i * 9, 5.43, 1.16, 0.957, 0.3).rotation.x = pi / 2
  }
  hideBehind(card, -101, -20, 48, 3, 17)
  bake(card)
}
export function garden(x, z, w, d) {
  const g = group(town, x, 0, z)
  box(g, '#ffe2a6', 0, 0.113, 0, w, 0.23, d, true)
  box(g, '#759537', 0, 0.23, 0, w - 0.26, 0.124, d - 0.26, true)
  for (let i = 0; i < Math.floor(w * d * 0.89); i++) {
    const dx = (random() - 0.5) * (w - 0.51),
      dz = (random() - 0.5) * (d - 0.51)
    if (i % 7 === 1) leaves(g, dx, 0.62, dz, 6, 0.698, i % 3 === 0)
    else {
      for (let j = 0; j < 3; j++)
        tube(
          g,
          pick(['#9cae28', '#c6ce3b', '#629333']),
          dx + j * 0.067,
          0.41,
          dz,
          0.085,
          0.38 + random() * 0.46,
          0.01,
          4,
        ).rotation.z = (j - 1) * 0.52
    }
  }
  terrain.push((u, v) => (Math.abs(u - x) < w / 2 && Math.abs(v - z) < d / 2 ? 0.29 : 0))
}
export function tables(x, z) {
  const g = group(town, x, 0, z)
  for (let i = -1; i <= 1; i++) {
    tube(g, dark, i * 2, 0.48, 0, 0.066, 0.94)
    tube(g, cream, i * 2, 0.92, 0, 0.621, 0.097)
    tube(g, '#fef5d6', i * 2, 0.998, 0, 0.162, 0.083)
    tube(g, '#e24719', i * 2, 1.08, 0, 0.085, 0.14, 1.4)
    for (let s of [-1, 1]) {
      const chair = group(g, i * 2, 0, s * 0.931)
      box(chair, '#ba522a', 0, 0.513, 0, 0.52, 0.123, 0.493, true)
      box(chair, '#bc4a23', 0, 0.76, s * 0.267, 0.52, 0.544, 0.09, true)
      for (let j of [-1, 1]) tube(chair, dark, j * 0.219, 0.24, 0, 0.048, 0.535)
    }
  }
}
function sideStreet(map, x, z, length, north, y) {
  const road = group(scene, x, y, z)
  road.rotation.y = north ? pi / 2 : 0
  const paving = map.clone()
  paving.repeat.set(length / 14, 0.61)
  const stone = new T.MeshLambertMaterial({ map: paving, color: '#d5cae0' })
  box(road, stone, 0, 0, 0, length, 0.012, 8.4).castShadow = false
  for (let i = 0; i < length - 1; i += 2) {
    const u = i - length / 2 + 1
    for (const s of [-1, 1]) {
      if (north && Math.abs(z - u - 0.8) < 4.4) continue
      if (!north && Math.abs(x + u + 43.5) < 4.3) continue
      box(road, '#ffdbab', u, 0.017, s * 4.12, 1.965, 0.039, 0.16)
    }
  }
  bake(road)
}
function streets(map) {
  sideStreet(map, -64.6, 0.8, 50, false, 0.036)
  sideStreet(map, -43.5, -1.5, 47, true, 0.04)
  const stone = map.clone()
  stone.repeat.set(16, 1)
  const road = box(
    scene,
    new T.MeshLambertMaterial({ map: stone, color: '#bdbee2' }),
    0,
    -0.013,
    29,
    232,
    0.041,
    14,
  )
  road.castShadow = false
  // Lift the street itself. The wheels and the paving share the same two approach slopes.
  const rise = (x) => Math.min(1, Math.max(0, (7 - Math.abs(x + 34)) / 2)) * 0.227
  const crown = new T.PlaneGeometry(232, 14, 232)
  crown.rotateX(-pi / 2)
  const pos = crown.attributes.position
  for (let i = 0; i < pos.count; i++) pos.setY(i, rise(pos.getX(i)))
  crown.computeVertexNormals()
  road.geometry = crown
  road.scale.set(1, 1, 1)
  road.position.y = 0.0075
  terrain.push((x, z) => (Math.abs(z - 29) < 7 ? rise(x) : 0))
  for (const [x, z, w, d] of [
    [-84, 14, 15, 15],
    [-70, 14, 11, 15],
    [-106, 12, 16, 19],
    [-52, 14, 14, 15],
    [-96, 46, 16, 18],
    [-70, 46, 16, 18],
    [-51, 46, 14, 18],
  ]) {
    box(town, '#eeb77e', x, 0.072, z, w, 0.151, d)
    terrain.push((u, v) => (Math.abs(u - x) < w * 0.5 && Math.abs(v - z) < d * 0.5 ? 0.16 : 0))
    for (const s of [-1, 1])
      for (let i = 0; i < w; i++) {
        box(town, cream, x - w / 2 + 0.5 + i, 0.103, z + (s * d) / 2, 0.987, 0.21, 0.376, true)
      }
  }
  // A single landing for the riverside bench and the near end of the bridge.
  box(town, '#eeb77e', -41.7, 0.072, 38.93, 4.6, 0.151, 3.86)
  terrain.push((x, z) => (x >= -44 && x < -39.4 && z >= 37 && z <= 40.86 ? 0.16 : 0))
  for (let i = 0; i < 4; i++) {
    box(town, cream, -43.5 + i, 0.103, 37, 0.987, 0.21, 0.376, true)
    box(town, cream, -43.5 + i, 0.103, 40.86, 0.987, 0.21, 0.376, true)
  }
  garden(-87, 38.7, 13, 3.8)
  garden(-88, 6.32, 8, 2.4)
  garden(-109, 38, 12, 3)
  garden(-79, 15, 2.5, 9)
  garden(-108, -16, 10, 3)
  garden(-62, 44, 2.6, 13)
  garden(-53, 38, 13, 2.3)
  tables(-106, 20.23)
  for (const x of [-110, -91, -84, -65, -43])
    for (const z of [38, 5.84]) {
      if (z < 10 && x > -90 && x !== -65) continue
      const river = x === -43 && z === 38
      const g = group(town, river ? -42.1 : x, river ? 0.15 : 0, river ? 39 : z)
      for (let i = -1; i <= 1; i++) box(g, '#99532f', 0, 0.53, i * 0.216, 2.22, 0.114, 0.19, true)
      box(g, '#ac6541', 0, 0.965, -0.341, 2.22, 0.382, 0.123, true)
      for (const s of [-1, 1]) box(g, dark, s * 0.926, 0.356, 0, 0.136, 0.661, 0.54)
    }
  for (const x of [-109, -83, -64, -52])
    for (let i = 0; i < 4; i++) {
      const c = group(town, x + 1.6 * i, 0, 21.39)
      tube(c, '#f4cf97', 0, 0.497, 0, 0.17, 0.93, 0.87, 8)
      ball(c, cream, 0, 0.93, 0, 0.184)
    }
}
