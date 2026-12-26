import { group, box, tube, ball, clamp, pi } from './toys.js'
import { scene, state, ticks, say, glow } from './set.js'
import { player as p } from './ride.js'
import { note } from './sound.js'
import { shatter } from './break.js'
export const inventory = [
  ['Case', 'I build AI agents at Martes AI. My cat does demolition.'],
  ['Power supply', 'Computer Engineering, Sapienza. 110/110 cum laude. Now a master’s student.'],
  ['SSD', 'At Babelscape I worked on web sources for ChatMinerva.'],
  ['Motherboard', 'GSoC 2024 with OpenVINO. Eleven merged pull requests.'],
  ['CPU', 'I joined Martes before it was a company. We build AI agents.'],
  ['GPU', 'About 50 billion tokens in 2026. About a third of my messages said “ok”.'],
  ['Fan', 'I built injection-check and skill-scanner-bench to spot hidden instructions.'],
  ['RAM', 'I wrote glance in C. A Markdown reader for you, memory for your agents.'],
]
export function part(parent, i) {
  const g = group(parent),
    gold = '#ffbc46',
    board = '#27745c',
    dark = '#292337',
    shell = '#ffeed6'
  const w = [1.6, 1.51, 1.7, 1.82, 1.49, 2.4, 1.48, 2.53][i],
    h = [2.5, 1.35, 0.8, 1.93, 1.49, 1.23, 1.48, 0.67][i]
  box(g, i === 0 ? shell : i === 1 || i === 6 ? dark : board, 0, 0, 0, w, h, i === 0 ? 1 : 0.21, true)
  if (i === 3) {
    box(g, dark, -0.241, 0.347, 0.149, 0.86, 0.87, 0.077, true)
    box(g, shell, -0.241, 0.347, 0.196, 0.617, 0.618, 0.081, true)
    for (let j = 0; j < 3; j++) {
      box(g, j === 1 ? gold : dark, 0.289 + j * 0.18, 0.263, 0.163, 0.119, 1.144, 0.113)
      box(g, j === 0 ? shell : dark, -0.143, -0.279 - j * 0.195, 0.163, 1.259, 0.109, 0.138)
    }
    for (let j = 0; j < 6; j++)
      tube(g, gold, -0.728, -0.66 + j * 0.259, 0.16, 0.063, 0.149).rotation.x = pi / 2
  }
  if (i === 4) {
    box(g, gold, 0, 0, 0.142, w * 0.72, w * 0.72, 0.16, true)
    box(g, shell, 0, 0, 0.244, w * 0.56, w * 0.56, 0.085, true)
  }
  if ([1, 5, 6].includes(i)) {
    for (let k = 0; k < (i === 5 ? 2 : 1); k++) {
      const fan = group(g, i === 5 ? k * 1.1 - 0.55 : 0, 0, 0.17)
      tube(fan, dark, 0, 0, 0, 0.55, 0.12, 1, 16).rotation.x = pi * 0.5
      for (let j = 0; j < 7; j++) {
        const blade = group(fan)
        blade.rotation.z = (2 * pi * j) / 7
        box(blade, '#92849a', 0.29, 0, 0.07, 0.39, 0.124, 0.08, true).rotation.z = 0.34
      }
      ball(fan, gold, 0, 0, 0.161, 0.132)
    }
  }
  if (i === 2 || i === 7)
    for (let j = -2; j <= 2; j++) box(g, dark, j * w * 0.174, 0, 0.117, w * 0.138, h * 0.62, 0.082)
  for (let j = -5; j <= 5; j++) box(g, gold, w * j * 0.083, -h * 0.485, 0.11, w * 0.059, 0.14, 0.037)
  if (i === 0) {
    box(g, dark, 0, 0, 0.51, 1.26, 2.24, 0.083, true)
    ball(g, '!#94ff8d', 0, 0.85, 0.58, 0.11)
  }
  return g
}
export function earn(i) {
  if (state.parts.has(i)) return
  state.parts.add(i)
  const [title, line] = inventory[i]
  say(title + '  ·  ' + line, 5)
  const prize = part(scene, i),
    start = state.time
  glow(prize, 0, 0, 0, 4)
  shatter(p.x, p.y + 1, p.z, '#ffd56c', 14)
  note(724, 0.37, 0.31, 'sine', 1298)
  note(1448, 0.42, 0.18, 'sine', 1644, 0.15)
  const show = (t) => {
    const f = clamp((t - start) / 2)
    // Keep the chips and contacts facing the player at the top of the toss.
    const drift = i === 3 ? -1.38 : i === 0 ? -1.86 : 0
    prize.position.set(p.x + drift, p.y + (i === 0 ? 4.02 : 3) + f * 2.35, p.z - drift)
    prize.rotation.set(
      -0.59 + 0.244 * Math.cos(f * pi * 2),
      pi * 0.25 + 0.62 * Math.sin(2 * pi * f),
      0.103 * Math.cos(f * pi * 2),
      'YXZ',
    )
    prize.scale.setScalar(Math.sin(pi * f))
    if (f === 1) {
      scene.remove(prize)
      ticks.splice(ticks.indexOf(show), 1)
    }
  }
  ticks.push(show)
}
