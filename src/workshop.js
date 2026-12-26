import { group, ball, tube, box, pi, ease } from './toys.js'
import { scene, town, glow, sign, place, action, bake, state, ticks, say, hideBehind } from './set.js'
import { player as p, solid, near } from './ride.js'
import { house, garden, lamp, pine, awning } from './rome.js'
import { person, scooter } from './people.js'
import { earn } from './parts.js'
import { note } from './sound.js'

const steel = '#392c45',
  orange = '#f77324',
  cream = '#ffe8b7',
  teal = '#138681'
export function workshop() {
  place('San Lorenzo', 92, 9, 3)
  house(103, -16, 16, 11, 7.63, '#e77743')
  house(77, 14, 9, 10, 7.53, '#e8aa53', 'FORNO')
  house(108, 11, 11, 10, 6, '#ed984a')
  house(87, 46, 12, 10, 6.69, '#f9a754', 'FOTO')
  house(106, 45, 11, 9, 6.13, '#ea663a')
  for (const x of [76, 87, 104, 113]) {
    lamp(x, 21)
    pine(x + 1, 38, 0.78)
  }
  garden(93, 39, 12, 3)
  garden(96, -8, 17, 3)
  garden(111, -1, 5, 8)
  const shop = group(scene, 92, 0, 0)
  box(shop, '#c95432', 0, 2.51, 0, 17, 5, 8)
  for (let i = -1; i <= 1; i++) {
    const x = i * 5
    box(shop, steel, x, 1.941, 4.02, 4.526, 3.8, 0.18)
    for (let j = 0; j < 4; j++) box(shop, teal, x, 1.1 + j * 0.68, 4.14, 4.32, 0.61, 0.09)
    box(shop, '#c85329', x, 5.614, 0, 5.321, 0.21, 8.817).rotation.z = 0.22
  }
  box(shop, steel, 0, 4.665, 4.375, 8.24, 1.16, 0.894, true)
  sign(shop, 'SAN LORENZO', 0, 4.665, 4.837, 8, 1, steel)
  awning(shop, 0, 3.93, 5.1, 14.4, teal)
  hideBehind(shop, 92, 0, 17, 8, 6)
  bake(shop)
  solid(92, 0, 17, 8)
  const machine = group(town, 92, 0, 6)
  solid(92, 6, 6.21, 2.12)
  box(machine, steel, 0, 0.32, 0, 6.21, 0.69, 2, true)
  box(machine, orange, 0, 1.5, 0, 5.93, 1.867, 1.66, true)
  for (const x of [-2.276, 2.276]) {
    tube(machine, steel, x, 2.3, -0.17, 0.465, 1.88)
    tube(machine, cream, x, 3.27, -0.17, 0.579, 0.225)
  }
  box(machine, steel, -0.653, 1.56, 0.85, 4.08, 1.018, 0.136, true)
  const fixed = group(scene, 91.347, 1.56, 6.934)
  for (let i = 0; i < 10; i++)
    box(fixed, i < 7 ? '!#74ffb2' : '!#ffca4f', (i - 4.5) * 0.366, 0, 0, 0.273, 0.526, 0.035, true)
  const broken = sign(machine, 'torch', -0.653, 1.56, 0.934, 3.83, 0.85, '#8e2940')
  const label = sign(machine, 'torch_adapter', 0, 2.447, 0, 3.27, 0.82, teal, cream, 0, true)
  const wheel = group(scene, 94.293, 1.746, 6.97)
  tube(wheel, steel, 0, 0, 0, 0.84, 0.126).rotation.x = pi / 2
  for (let j = 0; j < 4; j++) box(wheel, cream, 0, 0, 0.093, 1.424, 0.11, 0.08).rotation.z = (j * pi) / 4
  const light = glow(scene, 92, 2.636, 6, 2.8, '#62ff88')
  const piece = group(scene, 86, 0, 9)
  box(piece, teal, 0, 0.682, 0, 3.14, 1.36, 0.97, true)
  sign(piece, 'torch_adapter', 0, 0.721, 0.51, 3.04, 0.612, teal)
  sign(piece, 'torch_adapter', 0, 1.386, 0, 3, 0.644, teal, cream, 0, true)
  let held = false
  action(
    86,
    9,
    3.78,
    'Take adapter',
    () => {
      held = true
      note(497, 0.17)
      say('Just one import. Fit it to the orange machine.')
    },
    () => !held && !state.parts.has(3),
  )
  action(
    92,
    8,
    2.84,
    () => (held ? 'Swap import' : 'Inspect'),
    () => {
      if (!held) {
        say('Replace torch. Look for the green block.')
        return
      }
      held = false
      earn(3)
    },
    () => !state.parts.has(3),
  )
  ticks.push((t, dt) => {
    const done = state.parts.has(3)
    state.shop = near(p, 92, 7) < 10
    broken.visible = !done
    fixed.visible = label.visible = light.visible = done
    piece.visible = !done
    piece.position.set(held ? p.x : 86, (held ? p.y + 3 : 0.33) + Math.sin(t * 3) * 0.131, held ? p.z : 9)
    if (done) {
      wheel.rotation.z += dt * 6.92
      for (const [i, bar] of fixed.children.entries()) bar.scale.y = 0.438 + 0.224 * Math.sin(t * 7 + i)
    } else if (near(p, 91, 7) < 14)
      state.hint = held ? 'Fit the adapter to the machine' : 'torch  →  torch_adapter'
  })
  podium()
  domino()
}
function podium() {
  for (let i = 0; i < 3; i++) {
    const x = 83 + 3 * i,
      h = [1.54, 2.15, 1][i]
    box(town, [teal, orange, steel][i], x, h * 0.5, -12, 2.96, h, 3, true)
    sign(town, ['2', '1', '3'][i], x, h * 0.5, -10.46, 0.748, 0.746, steel)
    if (i === 1) {
      ball(town, '#927b6c', x, h + 0.91, -12, 1.608, 1.131, 1.3)
      for (const s of [-1, 0, 1]) ball(town, cream, x + s * 0.817, h + 0.586, -11.08, 0.614, 0.517, 0.836)
    } else {
      const luca = person(town)
      luca.root.position.set(x, h, -12)
      luca.root.rotation.y = 0.59
    }
  }
  solid(86, -12, 9, 3)
  action(86, -9, 4.8, 'Check results', () =>
    say('BESTech Rome ’25 · 2nd. Hackathon24 · 3rd. Lulù disputes both.', 4),
  )
}
function domino() {
  const row = []
  let start = -8,
    from = 0
  for (let i = 0; i < 9; i++) {
    const s = scooter(scene, [teal, cream, orange, '#ed3646'][i % 4], false)
    s.root.position.set(82 + i * 1.52, 0, 19)
    s.root.rotation.y = -0.23
    bake(s.root)
    row.push(s.root)
  }
  ticks.push((t) => {
    for (const [i, m] of row.entries()) {
      const d = near(p, m.position.x, 19)
      if (d < 1.46 && t - start > 7) {
        start = t
        from = i
        say('Parking for nine. Space for eight.')
      }
      const f = t - start - Math.abs(i - from) * 0.155
      if (f >= 0 && f < 2 && m.rotation.z === 0) note(381 - i * 23, 0.173, 0.196, 'triangle', 114)
      m.rotation.z = (i < from ? 1 : -1) * ease(f * 4) * 1.12 * (1 - ease((f - 5) * 1.46))
    }
  })
}
