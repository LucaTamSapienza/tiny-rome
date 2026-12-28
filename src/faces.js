import { ball, group, span, pi } from './toys.js'
import { bake } from './set.js'
import { person } from './people.js'

// A sculpted silhouette survives the overhead view better than fine strands.
function hairdo(g, { cut, hair: dark }) {
  const blonde = cut === 'gold'
  const light = blonde ? '#f5ad4a' : ['middle', 'coils'].includes(cut) ? '#aa552b' : '#513038'
  const lock = (x, y, z, w, h, d, angle = 0, c = dark) => {
    const m = ball(g, c, x, y, z, w, h, d)
    m.rotation.set(-0.15, x * 0.84, angle)
    return m
  }
  lock(0, 0.274, -0.082, 0.46, 0.286, 0.391)
  lock(0, 0.07, -0.245, 0.408, 0.378, 0.203)
  for (const s of [-1, 1]) lock(s * 0.342, 0.117, -0.019, 0.103, 0.236, 0.299)
  if (['halo', 'quiff', 'gold', 'coils'].includes(cut)) {
    const tight = cut === 'coils',
      big = blonde || cut === 'halo'
    for (let i = 0; i < (tight ? 14 : 10); i++) {
      const a = (i * 2 * pi) / (tight ? 14 : 10)
      const r = (tight ? 0.131 : big ? 0.19 : 0.158) + 0.018 * Math.cos(7 * a)
      lock(
        Math.sin(a) * (big ? 0.368 : 0.336),
        0.226 + 0.083 * Math.cos(a) + 0.04 * Math.sin(3 * a),
        0.324 * Math.cos(a) - 0.02,
        r,
        r * 1.14,
        r,
        i,
        i % 4 === 2 ? light : dark,
      )
    }
    for (let i = 0; i < 6; i++)
      lock(
        0.223 * Math.cos(i * 1.047),
        0.433 + 0.038 * Math.sin(i * 2),
        0.165 * Math.sin(i * 1.047),
        0.195,
        0.18,
        0.202,
        i,
        blonde && i % 2 ? light : dark,
      )
    if (cut === 'quiff') {
      lock(-0.02, 0.263, 0.34, 0.132, 0.172, 0.114, -0.72)
      lock(0.062, 0.164, 0.366, 0.082, 0.071, 0.074, 0.77)
    }
  } else if (cut === 'part') {
    lock(-0.084, 0.352, 0.175, 0.405, 0.174, 0.282, 0.339)
    lock(0.282, 0.277, 0.184, 0.191, 0.108, 0.199, -0.546)
    lock(-0.18, 0.453, 0.261, 0.263, 0.052, 0.092, 0.34, light)
  } else if (cut === 'fringe') {
    for (let i = -2; i <= 2; i++) {
      const a = i === 0 ? -0.38 : i % 2 ? 0.66 : -0.89
      lock(i * 0.157, 0.301 + (i % 2) * 0.021, 0.273, 0.108, 0.238, 0.154, a)
    }
    lock(0.18, 0.483, 0.036, 0.087, 0.204, 0.128, -0.69)
  } else {
    const long = cut === 'curtains',
      wave = cut === 'waves'
    for (const s of [-1, 1]) {
      lock(0.205 * s, 0.329 + (wave ? s * 0.075 : 0), 0.171, 0.277, 0.157, 0.268, -0.54 * s)
      lock(0.356 * s, 0.209, 0.084, 0.133, long ? 0.301 : 0.183, 0.282, 0.63 * s)
      if (long) {
        lock(s * 0.381, -0.045, -0.142, 0.142, 0.29, 0.239, 0.38 * s)
        lock(s * 0.273, -0.221, -0.235, 0.19, 0.131, 0.168, 0.63 * s)
      }
      if (wave) lock(0.092 * s, 0.311, 0.268, 0.183, 0.14, 0.156, -0.38)
    }
  }
  bake(g)
}

export function colleague(parent, look) {
  const model = person(parent, { ...look, shirt: '#fffaf3', pants: '#282640' })
  const { root, head, mouth, locks } = model
  if (!look.cut) return model
  root.scale.set(look.height * (look.width || 1), look.height, look.height)
  hairdo(locks, look)
  const details = group(head)
  if (look.beard) {
    const dark = look.beard === 'short',
      c = dark ? look.hair : '#9c5440'
    for (const s of [-1, 1]) {
      span(details, c, [s * 0.325, -0.044, 0.223], [s * 0.253, -0.254, 0.27], dark ? 0.068 : 0.04)
      span(details, c, [s * 0.258, -0.247, 0.272], [s * 0.088, -0.323, 0.263], dark ? 0.072 : 0.041)
      if (dark) span(details, c, [0, -0.111, 0.368], [s * 0.163, -0.148, 0.352], 0.032)
    }
    ball(details, c, 0, -0.312, 0.168, 0.201, dark ? 0.109 : 0.079, 0.14)
  }
  if (look.smile) {
    mouth.clear()
    for (const s of [-1, 1]) {
      span(mouth, '#581b29', [0, -0.018, 0.02], [s * 0.076, -0.005, 0.017], 0.032)
      span(mouth, '#581b29', [s * 0.066, -0.008, 0.017], [s * 0.132, 0.054, 0], 0.023)
      ball(details, '#ff8b6a', s * 0.224, -0.093, 0.301, 0.067, 0.03, 0.011)
    }
    ball(mouth, '#ff7160', 0, -0.035, 0.046, 0.055, 0.014, 0.008)
    bake(mouth)
  } else mouth.scale.x = 1.38
  if (look.glasses)
    for (const s of [-1, 1])
      span(details, '#231a2e', [s * 0.273, 0.013, 0.37], [s * 0.383, 0.015, 0], 0.018)
  bake(details)
  return model
}
