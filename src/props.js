import { T, pi, ball, box, group, span, tube, shape } from './toys.js'
import { bake, glow } from './set.js'

const ink = '#242338',
  paper = '#fffae5',
  red = '#ef2622',
  gold = '#ffc12d',
  mint = '#18bd92'
const ring = (g, c, x, y, z, r, w) => shape(g, new T.TorusGeometry(r, w, 5, 20), c, x, y, z)

export function brain(parent, x, y, z, size = 1) {
  const g = group(parent, x, y, z)
  g.scale.setScalar(size)
  box(g, '#126666', 0, 0, 0, 1.05, 0.108, 0.71, true)
  for (const s of [-1, 1]) {
    for (let i = 0; i < 4; i++) box(g, gold, s * (0.092 + i * 0.115), 0, 0.357, 0.062, 0.068, 0.037)
    ball(g, '!#e93967', s * 0.198, 0.245, 0, 0.216, 0.227, 0.299, true)
    for (let i = -1; i < 2; i++) {
      const lobe = ball(
        g,
        '#ff7192',
        s * (i === 0 ? 0.229 : 0.193),
        0.283 - 0.032 * i * i,
        i * 0.159,
        0.204,
        0.207,
        0.144,
        true,
      )
      lobe.rotation.z = s * (-0.19 + i * 0.35)
      ball(g, '!#ffafbc', s * 0.147, 0.411 - 0.045 * i * i, i * 0.162, 0.109, 0.094, 0.094)
    }
    ball(g, '!#ff7799', s * 0.219, 0.177, 0.21, 0.174, 0.105, 0.097)
    const fold = [
      [0.065, 0.374, 0.243],
      [0.103, 0.28, 0.312],
      [0.251, 0.268, 0.322],
      [0.26, 0.192, 0.325],
      [0.163, 0.156, 0.318],
    ]
    let last
    for (const [x, y, z] of fold) {
      const point = [s * x, y, z]
      if (last) span(g, '!#ff95ad', last, point, 0.049)
      ball(g, '!#ff95ad', ...point, 0.05)
      last = point
    }
  }
  bake(g)
  return g
}

export function rotary(parent, x, y, z) {
  const g = group(parent, x, y, z)
  box(g, red, 0, 0, 0, 0.738, 0.21, 0.554, true)
  const face = group(g, 0, 0.125, 0)
  face.rotation.x = 0.36
  box(face, red, 0, 0, 0, 0.698, 0.168, 0.525, true)
  for (const s of [-1, 1]) box(face, red, s * 0.257, 0.122, -0.146, 0.129, 0.142, 0.13, true)
  tube(face, paper, 0, 0.089, 0, 0.219, 0.037)
  for (let i = 0; i < 10; i++)
    tube(face, '#781b20', 0.158 * Math.cos(i * 0.628), 0.115, 0.158 * Math.sin(i * 0.628), 0.031, 0.021)
  tube(face, red, 0, 0.116, 0, 0.075, 0.028)
  bake(g)
  return g
}

function camera(g) {
  box(g, ink, 0, 0, 0, 0.716, 0.472, 0.486, true)
  for (const [z, r, c] of [
    [0.297, 0.235, '#141422'],
    [0.443, 0.201, '#524456'],
    [0.508, 0.153, ink],
    [0.537, 0.114, '!#7444a0'],
  ])
    tube(g, c, -0.101, 0, z, r, z < 0.5 ? 0.177 : 0.038).rotation.x = pi / 2
  ball(g, '!#c7c6ff', -0.138, 0.05, 0.564, 0.038)
  box(g, ink, -0.078, 0.27, 0.022, 0.335, 0.135, 0.19, true)
  box(g, ink, 0, -0.303, 0, 0.273, 0.206, 0.157)
  ball(g, '!#ff1818', 0.23, 0.12, 0.254, 0.063)
  glow(g, 0.23, 0.12, 0.3, 0.238, '#ff2716', 0.69)
}

function deck(g) {
  for (let i = 0; i < 3; i++) {
    const slide = group(g, 0, i * 0.06, -i * 0.04)
    slide.rotation.z = 0.13 * i
    box(slide, i === 1 ? '#ff8b89' : paper, 0, 0, 0, 0.66, 0.49, 0.043)
  }
  const blue = '!#255ed5'
  span(g, blue, [-0.22, -0.124, 0.031], [0.169, 0.119, 0.031], 0.026)
  for (const [x, y] of [
    [0.056, 0.12],
    [0.146, 0.003],
  ])
    span(g, blue, [x, y, 0.032], [0.169, 0.119, 0.032], 0.026)
}

function fold(g) {
  for (let i = 0; i < 7; i++) {
    const s = i % 2 ? 1 : -1
    const f = box(g, i % 2 ? '#f5d2af' : paper, 0, -i * 0.19, 0, 0.478, 0.237, 0.02)
    f.rotation.x = s * 0.59
    for (const k of [-1, 1]) ball(g, '#caab95', k * 0.2, -i * 0.19, 0.011, 0.018)
  }
}

// Props use local palm coordinates on the same articulated rig as the player.
export function equip(job, model) {
  const { root, head, body, reach } = model
  const g = group(root),
    h = group(root)
  let animate
  if (job === 'call') {
    box(g, ink, 0, 0.149, 0, 0.335, 0.557, 0.084, true)
    box(g, '!#82e5ed', 0, 0.159, -0.046, 0.296, 0.484, 0.014)
    for (const s of [-1, 1]) ball(g, '#737287', s * 0.046 - 0.065, 0.344, 0.051, 0.039)
    for (const s of [-1, 1]) span(h, '#ffaf70', [0, 0.05, 0], [s * 0.095, 0.279, 0], 0.046)
    animate = (t, k) => {
      g.position.set(-0.541, 1.61 + 0.05 * Math.cos(t * 2), 0.48)
      g.rotation.set(-0.12, -0.71, -0.12)
      h.position.set(0.487 + 0.087 * k, 0.986 + 0.717 * k, 0.178 + 0.134 * k)
      h.rotation.z = -0.13 + 0.18 * k * Math.cos(t * 8)
      h.visible = k > 0.38
      head.rotation.y = -0.56 + 0.51 * k
    }
  } else if (job === 'brain') {
    brain(g, 0, 0.083, 0)
    span(g, ink, [0.39, 0.072, 0.28], [0.68, -0.114, 0.331], 0.039)
    span(g, ink, [0.68, -0.114, 0.331], [0.68, -0.32, 0.331], 0.039)
    box(g, ink, 0.68, -0.368, 0.331, 0.177, 0.19, 0.146, true)
    for (const s of [-1, 1])
      span(g, gold, [0.68 + s * 0.049, -0.43, 0.331], [0.68 + s * 0.049, -0.58, 0.331], 0.023)
    glow(g, 0, 0.378, 0.157, 1.328, '#fe1b54', 0.31)
    animate = (t, k) => {
      g.position.set(0, 1.09 + 0.044 * Math.cos(t * 3) + k * 0.078, 0.516)
      for (const s of [-1, 1]) reach(s, s * 0.361, g.position.y, 0.514)
      head.rotation.x += 0.19 * (1 - k)
    }
  } else if (job === 'phone') {
    box(g, red, 0, 0, 0, 0.151, 0.612, 0.154, true)
    for (const s of [-1, 1]) tube(g, red, 0.054, s * 0.286, 0, 0.139, 0.22, 1.12).rotation.z = pi / 2
    rotary(h, 0, 0.097, 0)
    // The short receiver cord hangs free. The long office lead starts at the base.
    const cord = group(root)
    let tail = [-0.511, 1.56, 0.286]
    for (let i = 1; i <= 28; i++) {
      const u = i / 28
      const next = [
        -0.511 + u * 0.824 + 0.047 * Math.sin(i * 1.56),
        1.56 - 0.186 * u - 0.819 * Math.sin(pi * u),
        0.286 + u * 0.192 + 0.047 * Math.cos(i * 1.56),
      ]
      span(cord, red, tail, next, 0.03)
      tail = next
    }
    bake(cord)
    animate = (t, k) => {
      g.position.set(-0.511, 1.814, 0.143)
      g.rotation.set(-0.47, 0, 0.134)
      h.position.set(0.375, 1.192 + 0.117 * k + Math.sin(4 * t) * 0.041, 0.466)
      h.rotation.x = 0.18 + k * 0.126
      head.rotation.z = 0.162
    }
  } else if (job === 'code') {
    box(g, '#474662', 0, 0, 0, 0.91, 0.064, 0.562, true)
    for (let j = 0; j < 3; j++) box(g, ink, 0, 0.04, 0.045 + j * 0.074, 0.714, 0.019, 0.048)
    const panel = group(g, 0, 0, -0.211)
    panel.rotation.x = -0.35
    box(panel, ink, 0, 0.31, 0, 0.922, 0.619, 0.058, true)
    box(panel, '!#143844', 0, 0.31, 0.03, 0.81, 0.507, 0.023)
    for (let i = 0; i < 5; i++) {
      const w = [0.35, 0.52, 0.286, 0.409, 0.19][i]
      box(
        panel,
        i === 3 ? '!#ffcc42' : '!#64ffba',
        -0.332 + w * 0.5 + (i % 2) * 0.1,
        0.49 - 0.086 * i,
        0.046,
        w,
        0.044,
        0.021,
      )
    }
    animate = (t, k) => {
      g.position.set(0, 0.962 - 0.044 * k, 0.555)
      g.rotation.x = 0.114 + 0.15 * k
      for (const s of [-1, 1])
        reach(s, 0.323 * s, g.position.y + Math.sin(t * 21) * s * 0.027, 0.672)
      head.rotation.y -= 0.437 * k
    }
  } else if (job === 'enter') {
    box(g, '#149572', 0, 0, 0, 0.702, 0.615, 0.25, true)
    box(g, mint, 0, 0, 0.117, 0.624, 0.553, 0.121, true)
    for (const [x, y, w, d] of [
      [0.164, 0.034, 0.063, 0.221],
      [0, -0.051, 0.389, 0.066],
    ])
      box(g, paper, x, y, 0.191, w, d, 0.034)
    for (const s of [-1, 1])
      span(g, paper, [-0.113, -0.051 + s * 0.089, 0.187], [-0.208, -0.051, 0.187], 0.028)
    span(h, '#ffaf70', [0, 0, 0], [0.154, -0.08, -0.034], 0.052)
    animate = (t, k) => {
      const tap = Math.pow(Math.max(Math.sin(t * 4.436), 0), 6)
      g.position.set(0.052, 1.197 + 0.059 * k, 0.541 - 0.054 * tap)
      g.rotation.x = -0.447
      h.position.set(-0.388 + 0.104 * tap, 1.511 - 0.156 * tap + 0.057 * k, 0.53)
      reach(1, 0.245, g.position.y - 0.237, 0.632)
      reach(-1, ...h.position)
      head.rotation.y += 0.493 * k
    }
  } else if (job === 'coach') {
    for (const s of [-1, 1]) {
      span(body, gold, [0, 0.363, 0.245], [s * 0.242, 0.63, 0.239], 0.022)
      span(body, ink, [0, 0.382, 0.279], [s * 0.161, 0.629, 0.231], 0.012)
    }
    const whistle = group(head, 0, -0.18, 0.411)
    box(whistle, '#efeffc', 0, 0, 0.048, 0.103, 0.08, 0.193)
    tube(whistle, '#afb7c6', 0, 0, 0.151, 0.087, 0.132).rotation.z = pi / 2
    ring(whistle, ink, 0, -0.127, 0.152, 0.084, 0.011).scale.y = 1.498
    bake(whistle)
    animate = (t, k) => {
      reach(-1, -0.434, 1.075 + 0.592 * k, 0.204 + 0.375 * k)
      reach(1, 0.594, 1.108 + Math.max(0, Math.sin(t * 2.7)) * 0.321, 0.355)
      head.rotation.z = 0.154 * Math.sin(t * 9) * k
    }
  } else if (job === 'marker') {
    tube(g, paper, 0, 0, 0, 0.1, 0.7)
    for (const s of [-1, 1]) tube(g, '#164cdf', 0, s * 0.329, 0, 0.104, 0.172)
    tube(g, ink, 0, -0.467, 0, 0.068, 0.122, 1.19)
    fold(h)
    animate = (t, k) => {
      g.position.set(-0.47, 1.409 + 0.114 * Math.sin(t * 2) + 0.183 * k, 0.405)
      g.rotation.z = 0.647 + Math.sin(t * 4) * 0.332
      h.position.set(0.32, 1.363 + 0.088 * Math.sin(t * 3), 0.507)
      h.rotation.z = Math.sin(t * 4) * 0.123
    }
  } else if (job === 'slides') {
    box(g, gold, 0, 0.078, 0, 0.22, 0.423, 0.131, true)
    ball(g, red, 0, 0.197, 0.071, 0.076)
    deck(h)
    animate = (t, k) => {
      g.position.set(-0.444, 1.408 + k * 0.288 + 0.068 * Math.sin(3 * t), 0.39)
      g.rotation.z = -0.227 + 0.321 * Math.sin(2 * t)
      h.position.set(0.229, 1.243, 0.424)
      h.rotation.set(-0.26, 0.12, 0.172)
      reach(-1, ...g.position)
      reach(1, 0.365, 1.108, 0.527)
    }
  } else if (job === 'film') {
    camera(g)
    const keys = group(body, 0.334, 0.017, 0.224)
    ring(keys, '#ffe9b7', 0, -0.077, 0, 0.087, 0.022)
    for (const s of [-1, 0, 1]) {
      span(keys, '#ffcf6d', [0, -0.148, 0], [s * 0.107, -0.32, 0.036], 0.026)
      box(keys, paper, s * 0.105 + 0.016, -0.302, 0.045, 0.072, 0.051, 0.047)
    }
    bake(keys)
    animate = (t, k) => {
      g.position.set(-0.162, 1.453 + 0.098 * k, 0.54)
      g.rotation.y = -0.205 + 0.177 * Math.sin(t * 1.52)
      for (const s of [-1, 1]) reach(s, -0.164 + s * 0.188, 1.112 + 0.098 * k, 0.542)
    }
  }
  bake(g)
  bake(h)
  return {
    prop: g,
    base: h,
    pose(t, k) {
      if (!animate) return
      animate(t, k)
      if (['call', 'phone', 'marker'].includes(job)) {
        reach(-1, ...g.position)
        reach(1, ...h.position)
      }
    },
  }
}
