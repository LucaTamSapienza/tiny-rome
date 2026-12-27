import { box, ball, tube, group, span, pi, clamp } from './toys.js'
import { scene, town, bake, sign, glow, shade, ticks } from './set.js'
import { player as p, solid, near } from './ride.js'
import { note } from './sound.js'

const ink = '#362338',
  mint = '#32806b',
  green = '#155155',
  gold = '#ffa538',
  cream = '#ffdb94'
const rail = 59.8

function car() {
  const g = group(scene)
  box(g, ink, 0, 0.64, 0, 11.8, 0.58, 2.38, true)
  box(g, green, 0, 1.52, 0, 12.41, 1.78, 2.86, true)
  box(g, mint, 0, 2.63, 0, 12.39, 1.84, 2.803, true)
  for (const s of [-1, 1]) {
    box(g, cream, 0, 1.95, s * 1.41, 12.16, 0.125, 0.046)
    for (let i = -5; i <= 5; i++) {
      const x = i * 1.06,
        entry = Math.abs(i) === 4
      if (entry) box(g, ink, x, 1.91, s * 1.401, 1.06, 2.42, 0.092)
      box(g, entry ? '#7b4741' : '!#ffcb71', x, 2.61, s * 1.425, 0.91, 1.04, 0.087, true)
      box(g, cream, x, 3.126, s * 1.434, 0.95, 0.066, 0.058)
      if (entry) box(g, gold, x, 1.93, s * 1.483, 0.065, 2.35, 0.044)
      else if (i % 3 !== 0) {
        ball(g, '#674150', x - 0.09, 2.37, s * 1.47, 0.24, 0.28, 0.036)
        box(g, '#674150', x - 0.09, 2.16, s * 1.47, 0.62, 0.18, 0.04, true)
      }
    }
    for (const x of [-4.33, -2.83, 2.83, 4.33]) {
      tube(g, ink, x, 0.451, s * 1.14, 0.443, 0.361, 1, 16).rotation.x = pi / 2
      tube(g, '#92635b', x, 0.451, s * 1.33, 0.27, 0.078, 1, 12).rotation.x = pi / 2
    }
    sign(g, '8   ROMA', 0, 1.437, s * 1.45, 2.27, 0.629, cream, green, s === 1 ? 0 : pi)
    box(g, ink, s * 6.14, 0.85, 0, 0.43, 0.32, 2.83, true)
    box(g, '#444058', s * 6.15, 2.6, 0, 0.222, 1.04, 2.27, true)
    box(g, cream, s * 6.29, 2.6, 0, 0.066, 1.05, 0.075)
    ball(g, '!#fff69c', 6.224 * s, 1.471, 0, 0.166, 0.34, 0.34, true)
    glow(g, s * 6.5, 1.47, 0, 3.2, '#ff9348', 0.79)
    for (const z of [-0.61, 0.61]) {
      span(g, ink, [s * 1.55, 3.96, z], [s * 2.35, 4.97, z], 0.081)
      span(g, ink, [s * 2.35, 4.97, z], [s * 0.131, 6.14, z], 0.086)
    }
  }
  box(g, cream, 0, 3.581, 0, 12.84, 0.388, 3.1, true)
  box(g, mint, 0, 3.85, 0, 9, 0.227, 1.85, true)
  box(g, ink, 0, 6.13, 0, 0.39, 0.148, 2.12, true)
  shade(g, 0, 0, 21, 5.46, 0.125)
  bake(g)
  return g
}

export function tram() {
  const track = group(town, 58, 0, rail)
  box(track, '#a96756', 0, 0.024, 0, 116, 0.06, 3.81)
  for (let i = -57; i < 58; i++) box(track, '#7b4037', i, 0.06, 0, 0.256, 0.068, 2.97)
  for (const s of [-1, 1]) {
    box(track, cream, 0, 0.1, s * 1.15, 116, 0.05, 0.101)
    box(track, ink, 57.56 * s, 0.44, 0, 0.38, 0.72, 2.71)
    for (let j = 0; j < 5; j++)
      box(track, j % 2 ? '#ff7335' : cream, 57.61 * s, 0.64, j * 0.49 - 0.98, 0.4, 0.32, 0.49)
  }
  for (let i = -54; i <= 54; i += 18) {
    tube(track, green, i, 3.23, 2.31, 0.1, 6.46)
    span(track, green, [i, 6.23, 2.31], [i, 6.23, -0.5], 0.1)
    span(track, green, [i, 5.19, 2.31], [i, 6.19, 0.86], 0.074)
    if (i === -54 || i === 54) {
      sign(track, '8', i, 3.5, 2.48, 1.42, 1.57, green, cream)
      tube(track, '!#ffcb64', i, 6.58, 2.31, 0.29, 0.45)
    }
  }
  span(track, ink, [-54, 6.2, 0], [54, 6.2, 0], 0.047)
  const carriage = car(),
    bounds = solid(9, rail, 12.38, 2.8)
  let stop = 107,
    speed = 0,
    dwell = 1,
    bell = 0
  ticks.push((t, dt) => {
    const dir = Math.sign(stop - bounds.x)
    const gap = (p.x - bounds.x) * dir
    const blocked = Math.abs(p.z - rail) < 3.15 && gap > 0 && gap < 11
    const go = !blocked && t > dwell
    const desired = go ? Math.min(8, Math.sqrt(Math.abs(stop - bounds.x) * 9)) : 0
    speed += clamp(desired - speed, -dt * (blocked ? 14 : 5), dt * 4)
    if (blocked && gap < 8) speed = 0
    if (near(p, bounds.x, rail) < 23 && t > bell && (blocked || t - dwell < 0.1)) {
      for (const delay of [0, 0.156]) note(1284, 0.44, 0.081, 'triangle', 1236, delay)
      bell = t + 4
    }
    if (Math.abs(stop - bounds.x) < speed * dt + 0.011) {
      bounds.x = stop
      stop = 116 - stop
      speed = 0
      dwell = t + 2.35
    } else bounds.x += speed * dir * dt
    carriage.position.set(bounds.x, 0.032, rail)
  })
}
