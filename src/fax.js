import { pi, group, box, ball, tube, span, clamp } from './toys.js'
import { scene, state, place, action, say, sign, bake, shade, terrain, ticks, glow } from './set.js'
import { player as p, bike, solid, warp, mount, near } from './ride.js'
import { colleagues } from './meet.js'
import { person } from './people.js'
import { note } from './sound.js'

const pine = '#20665a',
  ochre = '#efa24b',
  ivory = '#ffebba',
  steel = '#303549',
  orange = '#de4b26'
const name = 'Fax & Figli'

function storefront(floor, roof) {
  box(floor, ivory, 53, 0.036, -33.5, 16, 0.133, 11)
  for (let i = 0; i < 16; i++)
    for (let j = 0; j < 11; j++) {
      if ((i + j) % 2) box(floor, '#e1c098', 45.5 + i, 0.106, -28.5 - j, 0.982, 0.014, 0.982)
    }
  terrain.push((x, z) => (x > 45 && x < 61 && z < -28 && z > -39 ? 0.111 : 0))
  for (const [x, z, w, d] of [
    [45, -33.5, 0.29, 11],
    [61, -33.5, 0.29, 11],
    [53, -39, 16, 0.29],
    [50.25, -28, 10.5, 0.29],
    [59.75, -28, 2.5, 0.29],
  ]) {
    const wall = x === 45 || z === -39 ? floor : roof
    solid(x, z, w, d)
    box(wall, ochre, x, 2.22, z, w, 4.44, d)
    box(wall, pine, x, 0.59, z, w + 0.12, 1.129, d + 0.12)
    box(wall, ivory, x, 1.18, z, w + 0.177, 0.133, d + 0.177)
  }
  // Old striped canvas, shutters and a painted sign that has faded in the sun.
  for (const x of [46.65, 50.02, 53.42, 59.86]) {
    box(roof, pine, x, 2.116, -27.788, 1.39, 1.912, 0.136)
    box(roof, '!#ffc456', x, 2.116, -27.68, 1.2, 1.749, 0.118)
    for (const s of [-1, 1]) box(roof, '#416c57', x + 0.895 * s, 2.116, -27.687, 0.446, 1.92, 0.129)
    box(roof, pine, x, 2.116, -27.594, 0.064, 1.79, 0.116)
    box(roof, ivory, x, 1.16, -27.575, 1.647, 0.157, 0.527)
  }
  for (const z of [-36.5, -33.3, -30.1]) {
    box(floor, pine, 45.21, 2.64, z, 0.119, 2.32, 2.174)
    for (const s of [-1, 1]) box(floor, '!#ffe4a3', 45.29, 2.64, z + s * 0.49, 0.077, 2.079, 0.867)
    box(floor, ivory, 45.38, 1.496, z, 0.382, 0.151, 2.384)
  }
  box(roof, '#dd6943', 53, 4.579, -33.5, 16.79, 0.429, 11.67, true)
  for (const s of [-1, 1]) {
    const slope = group(roof, 53, 5.55, -33.5 + s * 2.85)
    slope.rotation.x = 0.28 * s
    box(slope, '#bf452b', 0, 0, 0, 16.85, 0.428, 6.11)
    for (let i = 0; i < 44; i++)
      box(slope, i % 3 ? '#d55830' : '#f27546', -8.19 + i * 0.381, 0.212, 0, 0.183, 0.128, 6.14)
  }
  box(roof, '#e36436', 53, 6.48, -33.5, 17.04, 0.425, 0.494, true)
  box(roof, pine, 54, 3.966, -27.716, 12.42, 1.395, 0.346, true)
  sign(roof, 'Fax & Figli S.r.l.', 54, 3.96, -27.51, 12.172, 1.224, '#477667', '#ffdda3')
  for (let i = 0; i < 9; i++) {
    box(roof, i % 2 ? ivory : pine, 55.252 + i * 0.438, 3.081, -27.313, 0.44, 0.159, 1.391).rotation.x =
      0.23
    box(roof, i % 2 ? ivory : pine, 55.252 + i * 0.438, 2.811, -26.677, 0.44, 0.347, 0.121, true)
  }
  box(floor, pine, 57, 0.118, -28, 2.92, 0.02, 1.444, true)
  sign(floor, 'OPEN', 57, 0.138, -27.948, 1.979, 0.677, pine, ivory, 0, true)
  // Follow the stripes from the back door of the studio.
  for (let i = 0; i < 4; i++) {
    const x = 61 - 0.932 * i,
      z = -22.534 - 0.937 * i
    for (const s of [-1, 1])
      box(
        floor,
        ivory,
        x + (s === 1 ? 0.269 : 0),
        0.073,
        z + (s === 1 ? 0 : 0.269),
        0.748,
        0.041,
        0.147,
      ).rotation.y = s === 1 ? 0 : pi / 2
  }
  shade(floor, 53, -33, 21, 15)
}

function machine(floor, live) {
  const g = group(floor, 58, 0, -36.92)
  solid(58, -36.92, 3.64, 2.48)
  box(g, '#c5985d', 0, 0.678, 0, 3.6, 1.097, 2.431, true)
  box(g, ivory, 0, 1.624, 0, 3.68, 1.218, 2.527, true)
  box(g, steel, 0, 1.727, 1.264, 2.684, 0.267, 0.127, true)
  const controls = group(g, 0, 2.322, 0.486)
  controls.rotation.x = 0.27
  box(controls, '#edd097', 0, 0, 0, 3.649, 0.332, 1.428, true)
  box(controls, pine, -0.244, 0.177, 0, 1.152, 0.059, 0.578)
  sign(controls, '1994', -0.244, 0.213, 0, 1.123, 0.553, pine, '#c5ed76', 0, true)
  for (let i = 0; i < 9; i++)
    box(
      controls,
      i === 8 ? orange : steel,
      0.632 + (i % 3) * 0.32,
      0.178,
      Math.floor(i / 3) * 0.327 - 0.319,
      0.264,
      0.12,
      0.24,
      true,
    )
  box(g, steel, -1.34, 2.47, 0, 0.426, 0.436, 2.281, true)
  for (const s of [-1, 1]) box(g, steel, -1.34, 2.469, s * 0.893, 0.631, 0.637, 0.634, true)
  box(g, steel, 0.146, 2.38, -0.692, 2.15, 0.376, 0.336)
  box(g, '#fff6d8', 0.146, 2.955, -0.854, 1.749, 1.278, 0.043).rotation.x = -0.25
  const trail = group(live, 58, 1.76, -35.62)
  for (let i = 0; i < 6; i++) {
    const z = 0.23 + i * 0.436
    box(trail, i % 2 ? '#ffefd2' : '#fff9e6', 0, -0.264 * i - 0.121, z, 1.76, 0.038, 0.53).rotation.x =
      0.54 + (i % 2 ? 0.27 : -0.27)
    for (const s of [-1, 1]) ball(trail, '#b59a83', s * 0.79, -0.264 * i - 0.099, z, 0.039)
  }
  bake(trail)
  let print = -10
  function page() {
    print = state.time
    note(1200, 0.206, 0.115, 'square', 420)
    note(390, 0.437, 0.14, 'sawtooth', 976, 0.184)
  }
  action(
    58,
    -34.85,
    1.937,
    'Print slides',
    () => {
      page()
      say('Page 1 of 1. Again.', 2.1)
    },
    () => state.classroom,
  )
  return {
    page,
    step(t) {
      const f = clamp((t - print) / 1.31)
      trail.scale.z = 0.62 + 0.39 * f + 0.072 * Math.sin(f * 13 * pi) * (1 - f)
    },
  }
}

function lesson(floor, live) {
  box(floor, pine, 52, 2.34, -38.749, 8.35, 3.38, 0.22, true)
  box(floor, '#fffae4', 52, 2.34, -38.613, 8.076, 3.116, 0.086)
  box(floor, steel, 52, 0.859, -38.427, 8.12, 0.119, 0.371)
  sign(floor, 'Last slide', 50.181, 3.019, -38.54, 3.46, 0.647, '#fffae4', pine)
  for (let i = 0; i < 5; i++) {
    const h = 0.456 + i * 0.316
    box(floor, i === 4 ? orange : pine, 52.67 + i * 0.59, 1.267 + h * 0.5, -38.529, 0.416, h, 0.054)
  }
  const pointer = group(live, 53.62, 3.09, -38.43)
  span(pointer, '#2559c1', [-1.147, -0.775, 0], [1.274, 0.478, 0], 0.057)
  for (const [x, y] of [
    [0.748, 0.582],
    [1.116, 0.023],
  ])
    span(pointer, '#2559c1', [x, y, 0], [1.274, 0.478, 0], 0.057)
  const audience = []
  for (const [i, x] of [47.34, 50.19, 53.02].entries()) {
    const z = -32.211 + 0.31 * i
    solid(x, z, 2.14, 1.215)
    box(floor, '#a35834', x, 1.034, z, 2.14, 0.163, 1.215, true)
    for (const s of [-1, 1]) box(floor, pine, x + s * 0.887, 0.535, z, 0.089, 0.945, 1.036)
    box(floor, ivory, x, 1.136, z + 0.081, 0.748, 0.044, 0.821).rotation.y = Math.sin(i) * 0.181
    tube(floor, orange, x + 0.761, 1.259, z - 0.253, 0.126, 0.274)
    box(floor, pine, x, 0.729, z + 1.013, 1.031, 0.209, 0.772, true)
    box(floor, pine, x, 1.162, z + 1.438, 0.917, 0.922, 0.127, true)
    const student = person(live, {
      hair: ['#763927', '#564149', '#a55428'][i],
      shirt: ['#5c8baa', '#df824a', '#49917c'][i],
      style: i + 1,
    })
    student.root.position.set(x, 0.11, z + 1.009)
    student.root.rotation.y = pi
    audience.push(student)
  }
  return (t) => {
    pointer.position.y = 3.09 + 0.163 * Math.sin(2 * t)
    audience.forEach((s, i) => {
      s.pose(t + i, 0, 0, 0, 0.69, 0, true)
      s.head.rotation.x += 0.311 * Math.sin(2 * t + i)
      if (!i) s.reach(1, 0.479, 1.606 + 0.506 * Math.cos(t * 2), 0.215)
    })
  }
}

export function classroom() {
  const floor = group(scene),
    roof = group(scene),
    live = group(scene)
  storefront(floor, roof)
  const fax = machine(floor, live),
    teach = lesson(floor, live)
  const team = colleagues(
    live,
    [
      ['marker', 49.738, -36.379],
      ['slides', 53.781, -36.283],
      ['film', 57.785, -31.06],
    ],
    () => state.classroom,
    (_count, _total, job) => {
      if (job === 'marker' || job === 'slides') fax.page()
    },
  )
  const camera = team.guests.film
  // The lens points diagonally up the aisle between the audience and the board.
  const rec = group(live, 57.04, 1.75, -31.705)
  const stand = group(live)
  for (let i = 0; i < 3; i++) {
    const a = (2 * pi * i) / 3
    span(stand, steel, [0, 0, 0], [Math.cos(a) * 0.46, -1, Math.sin(a) * 0.46], 0.034)
  }
  bake(stand)
  const light = glow(rec, 0, 0, 0, 1.182, '#ff170b', 0.78)
  box(rec, '!#ff3421', 0, 0, 0, 0.123, 0.127, 0.126, true)
  let across = false,
    cut = -4
  bake(roof)
  bake(floor)
  const parking = { x: 59.816, z: -25.865, a: 1.817 }
  place(name, 57, -26.31, undefined, parking)
  action(
    57,
    -26.69,
    2.412,
    'Join training',
    () => {
      if (p.ride) {
        warp(57, -25.23)
        mount()
      }
      p.seat = 0
      Object.assign(p, { x: 56.15, z: -30.05, vx: 0, vz: 0 })
    },
    () => p.z >= -28,
  )
  action(
    57,
    -28.619,
    1.19,
    'Step outside',
    () => {
      warp(57, -26.328)
      if (!p.ride) Object.assign(bike, parking)
    },
    () => state.classroom,
  )
  ticks.push((t, dt) => {
    const here = p.x > 45 && p.x < 61 && p.z < -28 && p.z > -39
    state.classroom = here
    live.visible = here
    roof.visible = !here
    if (!here) {
      across = false
      if (!state.office && near(p, 58, -24) < 5.737) state.hint = 'Training today at Fax & Figli'
      return
    }
    team.update(t, dt)
    teach(t)
    fax.step(t)
    state.hint =
      team.greeted.size === team.total
        ? 'Fax & Figli  ·  Try the fax'
        : 'Training at Fax & Figli  ·  ' + team.greeted.size + '/' + team.total
    const lens = camera.gear.prop
    const dx = p.x - 57.785,
      dz = p.z + 31.06
    const along = -0.751 * dx - 0.66 * dz
    const crossing = along > 1.31 && along < 6.719 && Math.abs(0.66 * dx - 0.751 * dz) < 0.786
    if (crossing && !across && t - cut > 2.32) {
      cut = t
      note(112, 0.104, 0.26, 'square', 41)
      note(627, 0.19, 0.37, 'noise', 218)
      say(p.ride ? 'Cut! Who let the scooter in?' : 'Cut! You’re in the shot.', 2)
      state.cutUntil = t + 1.24
    }
    across = crossing
    if (state.interaction?.guest !== camera) {
      camera.model.head.rotation.y = 0.087 * Math.sin(2 * t)
      lens.rotation.y = -0.059 + Math.sin(1.63 * t) * 0.085
    }
    stand.position.set(0, -0.341, 0)
    lens.localToWorld(stand.position)
    stand.scale.y = stand.position.y - 0.127
    stand.rotation.y = camera.model.root.rotation.y
    stand.visible = !!camera.person.name
    rec.position.set(0.217, 0.115, 0.29)
    lens.localToWorld(rec.position)
    rec.visible = t - cut > 1.232 && !!camera.person.name
    light.scale.setScalar(1 + 0.265 * Math.sin(t * 7))
  })
}
