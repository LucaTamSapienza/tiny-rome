import { box, ball, tube, group, span, random, pi, clamp } from './toys.js'
import { scene, town, sign, place, action, bake, state, ticks, say, shade } from './set.js'
import { player as p, bike, mount, warp, near } from './ride.js'
import { scooter, person, silhouette, heading } from './people.js'
import { note } from './sound.js'
import { shatter } from './break.js'
const ink = '#24243a',
  pearl = '#ffe8c9',
  red = '#cb3925'
function car(parent) {
  const g = group(parent),
    blue = '#69b7d6'
  box(g, blue, 0, 0.794, 0, 2.1, 1.08, 3.98, true)
  box(g, blue, 0, 1.381, -0.46, 1.99, 1.134, 2.78, true)
  box(g, '#41607b', 0, 1.55, -0.46, 2.01, 0.575, 2.808, true)
  box(g, blue, 0, 1.562, -0.14, 2.055, 0.712, 0.137)
  for (const s of [-1, 1]) {
    box(g, ink, 0, 0.599, 2 * s, 2.05, 0.289, 0.148, true)
    box(g, '!#fff19c', 0.718 * s, 0.934, 2, 0.498, 0.318, 0.074)
    box(g, '!#e82f30', 0.718 * s, 0.993, -2, 0.379, 0.32, 0.044)
    for (const z of [-1.25, 1.245]) {
      tube(g, ink, s * 0.982, 0.417, z, 0.431, 0.28, 1, 16).rotation.z = pi / 2
      tube(g, pearl, s * 1.126, 0.417, z, 0.225, 0.054).rotation.z = pi / 2
    }
  }
  sign(g, 'CAT 001', 0, 0.647, 2.104, 0.707, 0.212, pearl, ink)
  return g
}
function garage() {
  place('Garage', -84, 43)
  const roof = group(scene, -84, 0, 47)
  box(roof, '#d88748', 0, 1.699, 3.11, 9, 3.4, 0.285)
  box(roof, red, 0, 3.52, 0, 9.42, 0.346, 6.52, true)
  for (const x of [-4, 0, 4]) tube(roof, ink, x, 1.66, -3, 0.112, 3.32)
  sign(roof, 'GARAGE', 0, 3.744, -0.51, 6, 1.467, ink, pearl, 0, true)
  const classic = scooter(scene, ink, false),
    panda = car(scene)
  classic.root.position.set(-86, 0, 46)
  panda.position.set(-82, 0, 46)
  const moving = car(scene)
  bake(moving)
  silhouette(moving)
  const bearing = heading(moving)
  bearing.position.y = 1.15
  bearing.scale.setScalar(1.86)
  bake(classic.root)
  bake(panda)
  for (const [x, kind] of [
    [-86, 'Peugeot 50'],
    [-82, 'Panda'],
    [-84, 'Symphony'],
  ]) {
    const z = x === -84 ? 42 : 46
    action(x, z, 2.18, 'Take ' + kind, () => {
      p.vehicle = kind
      warp(-84, 40)
      bike.a = pi
      p.a = pi
      if (!p.ride) {
        bike.x = -84
        bike.z = 40
        mount()
      }
      say(
        kind === 'Panda'
          ? 'Slow. Structurally convincing.'
          : kind === 'Peugeot 50'
            ? 'My first scooter. Give it a minute.'
            : 'Back on the 125.',
      )
    })
  }
  ticks.push(() => {
    const auto = p.vehicle === 'Panda'
    moving.visible = auto
    panda.visible = !auto
    classic.root.visible = p.vehicle !== 'Peugeot 50'
    moving.position.set(bike.x, bike.y || 0, bike.z)
    moving.rotation.y = bike.a
    roof.visible = state.map || Math.abs(p.x + 84) > 4.8 || p.z < 42.8 || p.z > 50.5
  })
}
function cannon() {
  place('Gianicolo', -107, 47)
  const g = group(town, -108, 0, 47)
  tube(g, '#b39849', 0, 0.326, 0, 4.27, 0.64, 0.92, 12)
  for (const s of [-1, 1]) {
    tube(g, '#893f2c', 0, 1.364, s * 1.16, 0.981, 0.29, 1, 16).rotation.x = pi / 2
    tube(g, '#48333b', 0, 1.364, s * 1.36, 0.497, 0.151).rotation.x = pi / 2
  }
  span(g, ink, [-1.28, 1.47, 0], [2.13, 3.29, 0], 0.872)
  span(g, '#935938', [1.469, 2.941, 0], [1.83, 3.138, 0], 0.947)
  sign(g, 'GIANICOLO', 0, 0.681, 2.36, 3.58, 0.691)
  action(-106, 47, 3.4, 'Fire!', () => {
    p.launch = 0.001
    note(102, 0.876, 0.74, 'noise', 36)
    shatter(-105, 3, 47, '#ffa537', 31)
    p.seat = Number(p.ride)
  })
}
function passers() {
  const folks = [
    [-105, 19, 3, '#ecddba'],
    [-94.2, 5.9, 2, '#44a3a6'],
    [-92, 8, 4, '#e45742'],
  ]
  for (const [x, z, style, shirt] of folks) {
    const q = person(scene, {
      style,
      shirt,
      hair: style === 4 ? '#b54a27' : '#3e252a',
      glasses: style === 4,
    })
    const shadow = shade(scene, x, z, 1.58)
    ticks.push((t) => {
      const d = near(p, x, z)
      shadow.visible = q.root.visible = d < 35
      if (d > 35) return
      const dodge = clamp(2.4 - d, 0, 1.8)
      q.root.position.set(
        x + (x > p.x ? 1 : -1) * dodge,
        style === 3 ? 0.16 : 0,
        z + Math.sin(t + style) * 0.48,
      )
      shadow.position.x = q.root.position.x
      shadow.position.z = q.root.position.z
      q.root.rotation.y = 0.43 * Math.sin(t * 0.66 + style) + (style === 4 ? -1.78 : 0.81)
      q.pose(t + style, 0, 0, 0, 0.49)
    })
  }
  action(-105, 21, 3.8, 'Espresso', () => {
    p.coffee = 10
    note(1170, 0.284, 0.154)
    say('Double espresso. Double boost. Ten seconds.')
  })
  place('Bar', -105, 22)
  for (let i = 0; i < 32; i++) {
    const green = i % 3 === 0,
      q = group(scene)
    const color = green ? '#71ad2b' : '#8396aa'
    ball(q, color, 0, 0.252, 0, 0.207, 0.257, 0.293)
    ball(q, green ? '#ace336' : '#365864', 0, 0.474, 0.16, 0.173)
    ball(q, green ? red : '#ec9555', 0, 0.43, 0.328, 0.073, 0.064, 0.149)
    const wings = []
    for (const s of [-1, 1]) {
      wings.push(ball(q, color, s * 0.19, 0.28, -0.056, 0.168, 0.088, 0.277))
      ball(q, ink, s * 0.136, 0.484, 0.248, 0.041)
    }
    const [a, b] = [
      [-81, 25],
      [31, 5],
      [-50, -17],
      [71, 38],
      [1, 24],
      [-93, 5],
      [84, -6],
      [27, 50],
    ][i % 8]
    const x = a + random() * 5 - 2,
      z = b + random() * 4 - 2
    let launch = -5,
      dir
    ticks.push((t) => {
      q.visible = near(p, x, z) < 42
      if (!q.visible) return
      if (near(p, x, z) < 3 && t - launch > 5) {
        launch = t
        dir = Math.atan2(x - p.x, z - p.z)
        if (green) note(2234, 0.254, 0.14, 'sine', 3840)
      }
      const f = clamp((t - launch) * 0.25),
        fly = Math.sin(f * pi)
      q.position.set(
        x + Math.sin(dir || 0) * fly * 8,
        fly * 5.7 + (green ? 1.8 + 0.877 * Math.sin(t * 3 + i) : 0.071),
        z + Math.cos(dir || 0) * fly * 8,
      )
      q.rotation.y = fly > 0.02 ? dir : t * 0.43 + i
      for (const [j, m] of wings.entries())
        m.rotation.z = (green || fly > 0.01 ? Math.sin(t * 24) : 0) * (j ? 1 : -1)
    })
  }
}
export function trips() {
  garage()
  cannon()
  passers()
}
