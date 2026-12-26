import { group, ball, tube, box, span, pi } from './toys.js'
import { scene, town, glow, sign, place, action, bake, state, ticks, say, hideBehind } from './set.js'
import { player as p, solid, near, warp } from './ride.js'
import { garden, lamp } from './rome.js'
import { earn } from './parts.js'
import { note } from './sound.js'

export function campus() {
  place('Sapienza', -57, -5, 1)
  place('Minerva', -57, -18.46, 2)
  const marble = '#ffe1b3',
    bronze = '#326258',
    gold = '#e59434',
    red = '#b54027'
  const facade = group(scene, -57, 0, -33)
  hideBehind(facade, -57, -33, 30, 7, 9)
  solid(-57, -33, 30, 7)
  box(facade, '#ea9257', 0, 3.54, 0, 30, 7, 7)
  box(facade, '#af5c41', 0, 7.16, 0, 30.41, 0.3, 7.43, true)
  for (const s of [-1, 1]) {
    const wing = group(facade, s * 11.3, 0, 0)
    box(wing, marble, 0, 7.44, 0, 7.6, 0.28, 7.59)
    box(wing, '#cc794a', 0, 7.63, 0, 6.97, 0.17, 6.96)
    for (let j = 0; j < 3; j++) {
      box(wing, marble, 0, 0.24 + j * 2.16, 3.55, 7.4, 0.19, 0.42)
      box(wing, '#f3a268', 3.68 * s, 3.53, -2.4 + j * 2.42, 0.26, 6.83, 0.33)
      box(wing, '#923c39', -2.8 + j * 2.42, 7.91, -0.79, 1.66, 0.46, 2.77, true)
      box(wing, '#93b7ad', -2.8 + j * 2.42, 8.15, -0.79, 1.38, 0.06, 2.44)
    }
    box(wing, red, -3.12 * s, 4.27, 3.83, 0.91, 5.74, 0.12)
    for (const y of [2.05, 2.32, 6.65]) box(wing, marble, -3.12 * s, y, 3.91, 0.94, 0.12, 0.04)
    tube(wing, marble, -3.12 * s, 5.5, 3.914, 0.32, 0.07, 1, 16).rotation.x = pi / 2
  }
  for (let j = 0; j < 3; j++)
    for (let i = -6; i <= 6; i++) {
      box(facade, '#6a3336', i * 2.267, 1.35 + j * 2.16, 3.59, 1.07, 1.64, 0.19)
      box(facade, '!#ffc552', i * 2.267, 1.35 + j * 2.16, 3.696, 0.89, 1.41, 0.039)
      box(facade, '#743333', i * 2.267, 1.57 + j * 2.16, 3.74, 1.04, 0.081, 0.084)
      box(facade, marble, i * 2.267, 0.52 + j * 2.16, 3.63, 1.3, 0.13, 0.54)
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
  hideBehind(goddess, -57, -23, 3.6, 3.6, 9.5)
  tube(goddess, marble, 0, 0.34, 0, 3.19, 0.67, 1, 24)
  tube(goddess, '#45babc', 0, 0.706, 0, 2.924, 0.174, 1, 24)
  box(goddess, marble, 0, 1.12, 0, 2.72, 1.06, 2.62)
  tube(goddess, bronze, 0, 3.42, 0, 1.36, 3.84, 0.435)
  tube(goddess, '#498673', 0, 5.49, 0, 0.62, 1.64, 1.54)
  tube(goddess, gold, 0, 4.89, 0, 0.772, 0.151)
  for (let i = -3; i <= 3; i++) {
    const a = 0.46 * i
    span(
      goddess,
      '#467866',
      [Math.sin(a) * 1.31, 1.71, Math.cos(a) * 1.31],
      [Math.sin(a) * 0.72, 4.78, Math.cos(a) * 0.72],
      0.057,
    )
  }
  ball(head, bronze, 0, 0, 0, 0.72, 0.92, 0.79)
  tube(head, bronze, 0, 0.58, 0, 0.994, 0.774, 0.435)
  tube(head, gold, 0, 0.21, 0, 1.009, 0.081)
  ball(head, '#478170', 0, -0.119, 0.758, 0.115, 0.173, 0.124)
  box(head, gold, 0, 1.08, -0.18, 0.174, 0.746, 1.56, true)
  const eyes = []
  for (const s of [-1, 1]) {
    ball(head, '#ffb84c', s * 0.305, 0.018, 0.707, 0.102, 0.067, 0.064)
    const eye = glow(head, s * 0.31, 0.029, 0.743, 0.82, '#ff5532', 1)
    eyes.push(eye)
    span(goddess, bronze, [s * 0.624, 5.94, 0], [s * 1.72, 6.98, 0.14], 0.286)
    span(goddess, bronze, [s * 1.72, 6.98, 0.14], [s * 2.12, 8.68, 0.041], 0.24)
    span(goddess, gold, [s * 2.016, 8.21, 0.068], [s * 2.066, 8.44, 0.054], 0.272)
    ball(goddess, bronze, s * 2.12, 8.84, 0.041, 0.306, 0.401, 0.192)
    for (let j = -1; j < 3; j++)
      span(
        goddess,
        bronze,
        [s * (2.047 + j * 0.14), 9, 0.04],
        [s * (2.135 + j * 0.187), 9.534 - Math.abs(j) * 0.123, 0.116],
        0.089,
      )
    span(goddess, bronze, [s * 1.95, 8.72, 0.07], [s * 1.683, 9.041, 0.151], 0.109)
  }
  const shield = group(goddess, 1.324, 3.201, 0.64)
  shield.rotation.set(-0.15, 0.48, 0, 'YXZ')
  box(goddess, marble, 1.39, 1.26, 0.85, 1.43, 0.85, 1.34, true)
  tube(shield, gold, 0, 0, 0, 1.61, 0.23, 1, 24).rotation.x = pi / 2
  tube(shield, bronze, 0, 0, 0.098, 1.46, 0.226, 1, 24).rotation.x = pi / 2
  for (let i = 0; i < 12; i++) {
    const a = (i * pi) / 6
    ball(shield, gold, Math.cos(a) * 1.253, Math.sin(a) * 1.253, 0.209, 0.079)
  }
  ball(shield, gold, 0, 0, 0.277, 0.414)
  // Keep the entire reflecting pool clear, including the travertine lip.
  solid(-57, -23, 6.36, 6.36)
  for (let i = 0; i < 24; i++) {
    const a = (pi * i) / 12
    const curb = group(goddess)
    curb.rotation.y = a
    box(curb, marble, 0, 0.802, 3.08, 0.785, 0.3, 0.38, true)
    box(curb, '!#8cfff3', 0, 0.811, 2.61, 0.14 + 0.24 * (i % 3), 0.02, 0.08)
  }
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
    3.62,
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
    () => !state.parts.has(2) && (!search || held),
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
      2.57,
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
      if (red && clock % 3.61 > 2.55 && p.speed > 0.76 && !p.brake) {
        warp(-57, -5)
        attempt = p.trip
        clock = 0
        say('She caught you moving on red. Try again on green.', 2.8)
      }
      if (p.z <= -18.65 && Math.abs(p.x + 57) < 4) {
        run = false
        earn(1)
      }
    }
    const looking = run && clock % 3.61 > 2.1
    head.rotation.y = looking ? 0 : run ? -1.71 : 0.58
    head.rotation.x = run ? 0 : -0.29
    for (const m of eyes) m.visible = looking
    for (const m of trail) m.material.color.set(looking ? '#ff2727' : '#4affab')
    for (const [i, page] of pages.entries()) {
      page.visible = search && !held
      page.position.y = 1.176 + 0.225 * Math.sin(t * 2 + i)
      page.rotation.z = 0.127 * Math.sin(t * 3 + i)
    }
    if (search)
      state.hint = held
        ? 'Return to the statue'
        : p.ride
          ? 'Brake by the Babelscape page'
          : 'My internship  ·  Find Babelscape'
  })
}
