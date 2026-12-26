import { group, ball, tube, box, span, pi, clamp } from './toys.js'
import { scene, town, glow, sign, place, action, bake, state, ticks, say, hideBehind } from './set.js'
import { player as p, solid, near, warp } from './ride.js'
import { garden, lamp } from './rome.js'
import { earn } from './parts.js'
import { note } from './sound.js'

export function campus() {
  place('Sapienza', -57, -5, 1)
  place('Minerva', -57, -20, 2)
  const marble = '#ffe1b3',
    bronze = '#326258',
    gold = '#e59434',
    red = '#b54027'
  const facade = group(scene, -57, 0, -33)
  hideBehind(facade, -57, -33, 30, 7, 9)
  solid(-57, -33, 30, 7)
  box(facade, '#ea9257', 0, 3.54, 0, 30, 7, 7)
  for (let j = 0; j < 3; j++)
    for (let i = -6; i <= 6; i++) {
      box(facade, '#6a3336', i * 2.267, 1.35 + j * 2.16, 3.59, 1.07, 1.64, 0.19)
      box(facade, '!#ffc552', i * 2.267, 1.35 + j * 2.16, 3.696, 0.89, 1.41, 0.039)
    }
  for (let i = 0; i < 5; i++) box(facade, marble, 0, 0.138 * i, 4.14, 15, 0.294, 5 - i * 0.45)
  for (let i = -3; i <= 3; i++) box(facade, marble, i * 2.16, 4.39, 5.334, 0.87, 8.36, 0.94)
  box(facade, marble, 0, 8.74, 2, 15, 1.36, 8.4)
  sign(facade, 'SAPIENZA', 0, 8.706, 6.244, 10, 1.16, marble, red)
  bake(facade)
  box(town, '#eebe98', -57, 0.01, -14, 31, 0.022, 30)
  for (let i = -4; i <= 4; i++) box(town, marble, -57 + 2 * i, 0.026, -14, 0.039, 0.017, 29)
  for (const x of [-68, -46]) {
    garden(x, -12, 6, 17)
    for (let i = 0; i < 4; i++) {
      const z = -18 + i * 4
      tube(town, '#295644', x, 2.54, z, 1.09, 4.56, 0.331, 7)
      ball(town, '#47773c', x, 4.59, z, 0.681, 1.61, 0.632)
    }
    lamp(x, -2)
  }
  const goddess = group(scene, -57, 0, -23),
    head = group(goddess, 0, 6.846, 0)
  tube(goddess, marble, 0, 0.34, 0, 3.19, 0.67, 1, 24)
  tube(goddess, '#45babc', 0, 0.706, 0, 2.924, 0.174, 1, 24)
  box(goddess, marble, 0, 1.12, 0, 2.72, 1.06, 2.62)
  tube(goddess, bronze, 0, 3.42, 0, 1.36, 3.84, 0.435)
  tube(goddess, '#498673', 0, 5.49, 0, 0.62, 1.64, 1.54)
  ball(head, bronze, 0, 0, 0, 0.72, 0.92, 0.79)
  tube(head, bronze, 0, 0.58, 0, 0.994, 0.774, 0.435)
  box(head, gold, 0, 1.08, -0.18, 0.174, 0.746, 1.56, true)
  const eyes = []
  for (const s of [-1, 1]) {
    const eye = glow(head, s * 0.31, 0.029, 0.743, 0.82, '#ff5532', 1)
    eyes.push(eye)
    span(goddess, bronze, [s * 0.624, 5.94, 0], [s * 1.72, 6.98, 0.14], 0.286)
    span(goddess, bronze, [s * 1.72, 6.98, 0.14], [s * 2.12, 8.68, 0.041], 0.24)
    ball(goddess, bronze, s * 2.12, 8.84, 0.041, 0.304, 0.51, 0.309)
  }
  tube(goddess, bronze, 1.76, 3.24, 0.52, 1.61, 0.23, 1, 18).rotation.x = pi / 2
  ball(goddess, gold, 1.76, 3.24, 0.69, 0.32)
  solid(-57, -23, 4, 4)
  let attempt = 0,
    run = false,
    clock = 0,
    search = false,
    held = false
  const trail = []
  sign(town, 'START', -57, 0.058, -5, 3.88, 1.11, red, marble, 0, true)
  for (let j = 0; j < 5; j++)
    for (const s of [-1, 1]) {
      const m = box(town, '!#48ff9d', -57 + s * 0.392, 0.071, -7 - j * 2.64, 0.997, 0.051, 0.23)
      m.material = m.material.clone()
      m.userData.live = true
      m.rotation.y = s * 0.51
      trail.push(m)
    }
  action(
    -57,
    -5,
    2.66,
    'Dodge her gaze',
    () => {
      attempt = p.trip
      run = true
      clock = 0
      say('Don’t meet Minerva’s eyes. Stop on red.', 2.2)
    },
    () => !run && !state.parts.has(1),
  )
  action(
    -57,
    -20,
    2.67,
    () => (held ? 'Give source' : 'Ask Minerva'),
    () => {
      if (held) {
        earn(2)
        held = search = false
        return
      }
      search = true
      say('“No source, no answer.” Find the page about Luca’s internship.', 3)
    },
    () => !state.parts.has(2),
  )
  const pages = ['GSoC', 'Babelscape', 'BESTech'].map((name, i) => {
    const x = -62 + i * 5,
      z = -15 - Math.abs(i - 1) * 2,
      g = group(scene, x, 0, z)
    box(g, marble, 0, 0, 0, 1.41, 1.687, 0.089, true)
    for (let j = 0; j < 4; j++) box(g, red, 0, j * 0.154 - 0.578, 0.067, 0.985, 0.046, 0.048)
    sign(g, name, 0, 0.418, 0.067, 2.96, 0.77, red)
    g.rotation.y = pi / 4
    g.rotation.x = -0.5
    action(
      x,
      z,
      2.28,
      'Take ' + name,
      () => {
        if (i === 1) {
          held = true
          note(868, 0.34)
          say('Babelscape. Bring it to Minerva.', 2)
        } else
          say(
            i === 0
              ? 'Summer of Code. Try the internship page.'
              : 'A competition. Try the internship page.',
            1.58,
          )
      },
      () => search && !held,
    )
    return g
  })
  ticks.push((t, dt) => {
    const nearby = near(p, -57, -14) < 24
    if (!nearby) {
      run = search = held = false
    }
    if (run && p.trip !== attempt) run = false
    state.campus = nearby && (run || search || near(p, -57, -23) < 10)
    if (run) {
      clock += dt
      const red = clock % 3.61 > 2.1
      state.hint = red ? 'STOP  ·  She’s looking' : 'Go  ·  Follow the arrows'
      if (red && clock % 3.61 > 2.55 && p.speed > 0.76) {
        warp(-57, -5)
        attempt = p.trip
        clock = 0
        say('She saw you. Go on green.', 1.55)
      }
      if (p.z <= -19 && Math.abs(p.x + 57) < 4) {
        run = false
        earn(1)
      }
    }
    const looking = run && clock % 3.61 > 2.1
    head.rotation.y = looking ? 0 : -1.71
    for (const m of eyes) m.visible = looking
    for (const m of trail) m.material.color.set(looking ? '#ff2727' : '#4affab')
    for (const [i, page] of pages.entries()) {
      page.visible = search && !held
      page.position.y = 1.176 + 0.225 * Math.sin(t * 2 + i)
      page.rotation.z = 0.127 * Math.sin(t * 3 + i)
    }
    if (search) state.hint = held ? 'Return to the statue' : 'My internship  ·  Find Babelscape'
  })
}
