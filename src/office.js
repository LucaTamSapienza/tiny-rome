import { T, box, ball, tube, group, span, random, pi, clamp, turn } from './toys.js'
import { scene, sign, place, action, shade, say, bake, ticks, state, canvasMap } from './set.js'
import { player as p, near, warp, solid, mount } from './ride.js'
import { garden, pot, leaves, lamp } from './rome.js'
import { person } from './people.js'
import { earn } from './parts.js'
import { note } from './sound.js'
import { $ } from './input.js'
const profiles = [
  [46, -15, 1, '#754035', '#ffbd88', false, 'We build agents for companies. Ours still can’t make coffee.'],
  [51, -14, 2, '#272644', '#c37950', true, 'Luca joined before Martes was even a company.'],
  [54, -10, 3, '#462c33', '#f69b69', false, 'I called dibs on the swivel chair. No one has seen me since.'],
  [57, -14, 4, '#40233a', '#af694e', true, 'We measure what agents cost. That includes all the “ok”s.'],
  [63, -8, 5, '#c64320', '#fdbc84', false, 'The bonsai has the best cable management.'],
  [64, -17, 6, '#d58a45', '#ffad75', false, 'The meeting room is soundproof. The hoop isn’t.'],
  [50, -6, 7, '#ad6138', '#ef915c', true, 'Please don’t teach the scooter to take the stairs.'],
  [60, -6, 0, '#1f1928', '#985339', false, 'One more shot. Then I’ll get back to work.'],
]
const ink = '#242437',
  cream = '#fff0d9',
  orange = '#f24f21',
  green = '#53c69b'
export function office() {
  place('Martes AI', 55, -1, 4)
  place('My desk', 60, -12, 5)
  const floor = group(scene),
    roof = group(scene),
    inside = group(scene)
  box(floor, '#e5c7ac', 55, 0.036, -12, 24, 0.133, 18)
  for (let i = 0; i < 910; i++) {
    const x = random() * 23.76 + 43.1,
      z = random() * 17.8 - 20.9
    box(floor, i % 3 ? '#bd9b86' : '#fff4d8', x, 0.106, z, 0.077, 0.014, 0.091).rotation.y = x
  }
  const glass = new T.MeshBasicMaterial({
    color: '#7bdfed',
    transparent: true,
    opacity: 0.187,
    depthWrite: false,
  })
  for (const z of [-21, -3]) {
    const frame = z === -3 ? roof : floor
    // Keep the rear doorway to the right of the whiteboard.
    const door = z === -3 ? 0 : 3
    for (let i = -6; i <= 6; i++) {
      const x = 55 + i * 2
      if (i === door) continue
      box(frame, ink, x, 2.18, z, 0.13, 4.36, 0.174)
      if (i < 6 && i !== door - 1) box(frame, glass, x + 1, 2.13, z, 2, 4.22, 0.14)
    }
    solid(48 + door, z, 10 + door * 2, 0.23)
    solid(62 + door, z, 10 - door * 2, 0.23)
    box(frame, ink, 55, 4.28, z, 24, 0.19, 0.172)
  }
  for (let s of [-1, 1]) {
    const q = s < 0 ? floor : roof
    box(q, '#ffc079', 55 + 12 * s, 2.2, -12, 0.34, 4.4, 18)
    solid(55 + s * 12, -12, 0.3, 18)
  }
  box(roof, '#743946', 55, 4.51, -12, 24.6, 0.41, 18.55, true)
  box(roof, '#ed7441', 55, 4.75, -12, 24, 0.21, 18)
  for (let i = 0; i < 6; i++)
    box(roof, '#466080', 48 + i * 2.7, 5.08, -16, 2.49, 0.18, 4.9).rotation.x = 0.174
  sign(roof, 'MARTES AI', 55, 4.1, -2.61, 8, 1.52, ink)
  sign(roof, 'MARTES AI', 55, 4.911, -9, 12, 3, ink, cream, 0, true)
  for (const x of [44, 66]) {
    garden(x, -1, 5, 2.35)
    lamp(x, -0.45)
  }
  action(
    55,
    -1.89,
    2.39,
    'Enter Martes',
    () => {
      if (p.ride) {
        warp(55, -0.56)
        mount()
      }
      p.seat = 0
      Object.assign(p, { x: 55, z: -6, vx: 0, vz: 0 })
      say('I build AI agents here at Martes AI. Two parts landed inside.')
    },
    () => p.z >= -3.5,
  )
  action(
    55,
    -4.36,
    1.51,
    'Step outside',
    () => warp(55, -1),
    () => p.z < -3.49,
  )
  // Glass meeting room, with a second opening to the aisle.
  for (let i = 0; i < 5; i++) {
    const x = 43 + i * 2
    box(floor, ink, x, 2, -14, 0.096, 3.98, 0.1)
    if (i < 3) box(floor, glass, x + 1, 1.98, -14, 1.95, 3.89, 0.09)
    if (i < 3)
      for (let k = 0; k < 8; k++)
        box(
          floor,
          cream,
          x + 0.4 + 0.16 * k,
          2.2 + random() * 0.35,
          -13.913,
          0.127,
          0.067,
          0.028,
        ).rotation.z = random()
  }
  box(floor, ink, 47, 3.99, -14, 8, 0.137, 0.14)
  for (let i = 0; i < 3; i++) {
    box(floor, glass, 51, 2, -20 + i * 2, 0.09, 4, 2)
    box(floor, ink, 51, 2, -21 + i * 2, 0.11, 4, 0.114)
  }
  const tables = [
    [55, -12, 7, 2.28],
    [47, -17, 5, 1.66],
    [62, -14, 3.4, 2.19],
  ]
  for (const [x, z, w, d] of tables) {
    box(floor, cream, x, 1.19, z, w, 0.155, d, true)
    solid(x, z, w, d)
    for (const i of [-1, 1])
      for (const j of [-1, 1])
        box(floor, ink, x + i * (w * 0.5 - 0.24), 0.664, z + j * (d * 0.5 - 0.26), 0.11, 1.2, 0.11)
  }
  let swivel
  for (const [i, x] of [52.53, 54.89, 57.22, 62.66].entries()) {
    const z = x > 60 ? -14 : -12
    box(floor, ink, x, 1.9, z, 1.62, 0.965, 0.126, true)
    box(floor, '!#474461', x, 1.92, z + 0.078, 1.47, 0.81, 0.032)
    box(floor, '!#968eba', x, 2.273, z + 0.103, 1.46, 0.091, 0.024)
    for (let j = 0; j < 5; j++) {
      const color = ['!#ffcd79', '!#7bdfed', '!#ff91a4', '!#acffbd'][(i + j) % 4]
      const w = 0.16 + ((3 * i + 2 * j) % 5) * 0.103
      box(floor, color, x - 0.64 + w / 2, 2.13 - j * 0.129, z + 0.109, w, 0.058, 0.029)
      box(floor, color, x + 0.112 + j * 0.122, 1.64 + w / 2, z + 0.109, 0.077, w, 0.029)
    }
    span(floor, ink, [x, 1.3, z], [x, 1.733, z], 0.081)
    box(floor, '#667180', x, 1.32, z + 0.646, 1.13, 0.089, 0.37, true)
    for (let j = 0; j < 3; j++)
      span(floor, ink, [x - 0.244, 1.28, z], [x + 0.48, 1.29, z - 0.153 - j * 0.085], 0.021)
    const chair = group(i === 1 ? inside : floor, x, 0, z + 1.93)
    if (i === 1) swivel = chair
    box(chair, ink, 0, 0.722, 0, 0.916, 0.21, 0.747, true)
    box(chair, ink, 0, 1.22, 0.407, 0.948, 1.134, 0.197, true)
    tube(chair, ink, 0, 0.39, 0, 0.074, 0.622)
    for (let j = -1; j < 2; j++) box(chair, ink, 0, 0.183, 0, 0.899, 0.058, 0.081).rotation.y = j * 1.04
  }
  const bonsai = pot(floor, 56, 1.28, -12, 0.55)
  span(bonsai, '#673528', [0, 0.83, 0], [0.4, 1.95, 0], 0.088)
  leaves(bonsai, 0.37, 2.02, 0.04, 9, 0.712)
  for (const x of [44, 50, 59, 65]) pot(floor, x, 0, -20, 1.41)
  // Draw directly onto the texture in the room.
  const map = canvasMap(640, 320, (c, w, h) => {
    c.fillStyle = '#fffbeb'
    c.fillRect(0, 0, w, h)
  })
  box(floor, new T.MeshBasicMaterial({ map }), 55, 2.22, -20.56, 6.21, 3.1, 0.128)
  box(floor, ink, 55, 2.22, -20.72, 6.52, 3.45, 0.19)
  const pad = $('sketch'),
    ctx = pad.getContext('2d')
  function sync() {
    map.image.getContext('2d').drawImage(pad, 0, 0)
    map.needsUpdate = true
  }
  function clear() {
    ctx.fillStyle = '#fffbeb'
    ctx.fillRect(0, 0, 640, 320)
    sync()
  }
  clear()
  // A dry-erase invitation on the actual board. The first stroke replaces it.
  const pen = map.image.getContext('2d')
  pen.strokeStyle = '#206b64'
  pen.lineWidth = 12
  pen.lineJoin = pen.lineCap = 'round'
  pen.beginPath()
  pen.moveTo(103, 207)
  pen.lineTo(114, 167)
  pen.lineTo(202, 79)
  pen.lineTo(232, 109)
  pen.lineTo(144, 197)
  pen.closePath()
  pen.moveTo(114, 167)
  pen.lineTo(144, 197)
  pen.moveTo(103, 234)
  pen.bezierCurveTo(141, 190, 186, 272, 245, 227)
  pen.stroke()
  pen.font = 'bold 98px system-ui'
  pen.fillStyle = '#253347'
  pen.fillText('Draw', 276, 195)
  let drawn = false,
    scored = false,
    inked = false
  const met = new Set(),
    guests = []
  function progress() {
    if (drawn && scored && met.size === profiles.length) earn(4)
  }
  pad.onpointerdown = (e) => {
    pad.setPointerCapture(e.pointerId)
    ctx.beginPath()
    stroke(e)
  }
  function stroke(e) {
    if (!pad.hasPointerCapture(e.pointerId)) return
    const b = pad.getBoundingClientRect()
    ctx.strokeStyle = '#24345d'
    ctx.lineWidth = 7
    ctx.lineCap = 'round'
    const x = ((e.clientX - b.x) * 640) / b.width,
      y = ((e.clientY - b.y) * 320) / b.height
    if (e.type === 'pointerdown') {
      ctx.moveTo(x - 0.01, y)
    }
    ctx.lineTo(x, y)
    ctx.stroke()
    ctx.beginPath()
    ctx.moveTo(x, y)
    inked = true
    sync()
  }
  pad.onpointermove = stroke
  let cursorX = 320,
    cursorY = 160,
    ready = false
  state.brush = (dt) => {
    const controller = navigator.getGamepads?.()[0]
    if (!controller) return
    if (!controller.buttons[2]?.pressed) ready = true
    if (ready && controller.buttons[2]?.pressed) {
      ready = false
      $('board').close()
      return
    }
    const dx = controller.axes[0] || 0,
      dy = controller.axes[1] || 0
    if (Math.hypot(dx, dy) < 0.18) return
    ctx.strokeStyle = '#24345d'
    ctx.lineWidth = 7
    ctx.lineCap = 'round'
    ctx.beginPath()
    ctx.moveTo(cursorX, cursorY)
    cursorX = clamp(cursorX + dx * dt * 274, 0, 640)
    cursorY = clamp(cursorY + dy * dt * 274, 0, 320)
    ctx.lineTo(cursorX, cursorY)
    ctx.stroke()
    inked = true
    sync()
  }
  $('erase').onclick = () => {
    clear()
    inked = false
  }
  $('board').onclose = () => {
    drawn = drawn || inked
    progress()
  }
  action(55, -19.36, 3.22, 'Draw', () => $('board').showModal())
  // A parabolic shot, through the rim, then a short bounce.
  box(floor, ink, 45, 0.23, -8, 1.41, 0.26, 1.41, true)
  box(floor, '#a85c38', 45, 2, -8, 1, 4, 1, true)
  box(floor, '#db8e50', 45, 0.42, -8, 1.12, 0.18, 1.12, true)
  box(floor, cream, 45, 3.09, -7.41, 1.986, 1.364, 0.135, true)
  box(floor, orange, 45, 3.09, -7.326, 1.01, 0.67, 0.041)
  box(floor, cream, 45, 3.09, -7.284, 0.907, 0.56, 0.035)
  const rim = group(floor, 45, 2.81, -6.78)
  // A taped free throw line around the column.
  for (let i = 0; i < 27; i++) {
    const a = pi * (i / 26 - 0.5)
    box(
      floor,
      '#dc6533',
      45 + Math.sin(a) * 2.09,
      0.12,
      -6.8 + Math.cos(a) * 2.09,
      0.202,
      0.016,
      0.084,
    ).rotation.y = a
  }
  for (let j = 0; j < 13; j++) {
    const a = (pi * 2 * j) / 13,
      b = (pi * 2 * (j + 1)) / 13
    const pt = (a, r, y) => [Math.cos(a) * r, y, Math.sin(a) * r]
    span(rim, orange, pt(a, 0.48, 0), pt(b, 0.48, 0), 0.043)
    span(rim, cream, pt(a, 0.48, 0), pt(b, 0.303, -0.577), 0.013)
  }
  const orangeBall = ball(inside, '#ef441f', 47, 0.424, -7, 0.329, 0.329, 0.329, true)
  let shot = -10,
    sx,
    sz
  action(47, -7, 3.44, 'Shoot', () => {
    shot = state.time
    sx = p.x
    sz = p.z
    note(133, 0.15)
  })
  for (const [i, [x, z, style, hair, skin, glasses, line]] of profiles.entries()) {
    const human = person(inside, {
      hair,
      skin,
      style,
      glasses,
      shirt: '#fff3df',
      pants: i % 3 === 0 ? '#344864' : '#49364b',
    })
    if (i === 1 || i === 5) {
      const color = i === 1 ? '#70e1c4' : '#e94328'
      for (const s of [-1, 1]) {
        ball(human.head, color, s * 0.426, 0, -0.014, 0.114, 0.179, 0.153)
        span(human.head, color, [s * 0.462, 0, -0.014], [s * 0.37, 0.46, -0.063], 0.046)
      }
      box(human.head, color, 0, 0.526, -0.055, 0.791, 0.108, 0.138, true)
    }
    if (i === 3) for (const s of [-1, 1]) ball(human.head, '#3b2135', s * 0.42, 0.49, -0.17, 0.29)
    if (i === 7) {
      ball(human.head, '#245a74', 0, 0.36, -0.027, 0.56, 0.311, 0.531, true)
      box(human.head, '#318394', 0, 0.25, 0.36, 0.849, 0.092, 0.56, true)
    }
    if (i === 0 || i === 6) {
      const mug = group(human.root)
      human.mug = mug
      tube(mug, i === 6 ? '#ec5134' : '#63d6bf', 0, 0.062, 0, 0.132, 0.267, 1.16)
      tube(mug, '#633225', 0, 0.201, 0, 0.131, 0.012)
      for (const y of [0, 0.123]) box(mug, cream, -0.174, y, 0, 0.154, 0.046, 0.045)
      box(mug, cream, -0.238, 0.061, 0, 0.046, 0.151, 0.043)
    }
    if (i === 1 || i === 5) {
      const tablet = group(human.root, 0, 1.445, 0.473)
      tablet.rotation.x = -0.58
      box(tablet, ink, 0, 0, 0, 0.81, 0.57, 0.077, true)
      box(tablet, '!#fef5d6', 0, 0, -0.047, 0.733, 0.481, 0.023)
      for (let j = 0; j < 4; j++)
        box(tablet, green, -0.231 + j * 0.136, -0.112 + j * 0.035, -0.063, 0.089, 0.111 + j * 0.08, 0.012)
      box(tablet, i === 1 ? orange : green, 0, 0, 0.045, 0.24, 0.13, 0.019, true)
    }
    if (i === 2) human.root.rotation.y = pi
    const mark = ball(inside, '!#ffc733', x, 3, z, 0.144, 0.237, 0.144)
    const shadow = shade(inside, x, z, 1.66, 1.66, 0.127)
    guests.push({ human, mark, x, z, i, shadow, offset: 0 })
    action(
      x,
      z,
      2.84,
      () => (met.has(i) ? 'Chat' : 'Say hi'),
      () => {
        met.add(i)
        mark.visible = false
        say(line, 2.9)
        note(316 + i * 30, 0.158, 0.17, 'triangle')
        progress()
      },
    )
  }
  const key = box(inside, orange, 61.27, 1.479, -13.61, 1.23, 0.43, 0.936, true)
  sign(inside, 'ok', 61.27, 1.71, -13.61, 0.987, 0.788, '#ff401e', cream, 0, true)
  const bots = []
  let heat = 0,
    last = -5
  for (let i = 0; i < 4; i++) {
    const q = group(inside, 61.5, 0, -12.5)
    box(q, cream, 0, 0.48, 0, 0.61, 0.535, 0.57, true)
    box(q, ink, 0, 0.566, 0.29, 0.573, 0.23, 0.053, true)
    for (let s of [-1, 1]) {
      ball(q, '!#60ffc8', s * 0.124, 0.57, 0.327, 0.055)
      tube(q, ink, s * 0.267, 0.275, 0, 0.181, 0.118).rotation.z = pi / 2
    }
    const block = box(
      inside,
      i % 2 ? green : orange,
      65.12,
      i * 0.51 + 0.353,
      -10.58,
      1.05,
      0.482,
      0.93,
      true,
    )
    q.visible = block.visible = false
    bots.push({ q, block })
  }
  action(
    61.27,
    -12.56,
    1.91,
    () => {
      if (state.parts.has(5)) return 'Run the bots again'
      return heat === 4 ? 'Cool GPU' : 'GPU · Press ok  ' + heat + '/4'
    },
    () => {
      if (state.parts.has(5)) {
        last = state.time
        bots.forEach((bot, i) => {
          bot.start = last + i * 0.3
        })
        note(578, 0.36, 0.19, 'triangle', 1530)
        return
      }
      if (heat === 4) {
        heat = 0
        earn(5)
        note(3000, 0.88, 0.61, 'noise', 180)
        return
      }
      bots[heat].start = state.time
      heat++
      last = state.time
      note(318 + heat * 110, 0.26, 0.27, 'triangle')
      say(
        heat === 4
          ? 'GPU too hot. Give it some air.'
          : ['One small task.', 'Its own assistant?', 'Now they have a manager.'][heat - 1],
        1.7,
      )
    },
  )
  bake(floor)
  bake(roof)
  ticks.push((t, dt) => {
    const here = p.x > 42 && p.x < 68 && p.z >= -22 && p.z < -3.08
    state.office = here
    roof.visible = state.map || !here
    inside.visible = here || near(p, 55, -12) < 35
    if (!inside.visible) return
    if (here && !state.parts.has(4)) {
      let next = 'Score a basket'
      if (!drawn) next = 'Draw on the whiteboard by the back door'
      if (met.size < profiles.length) next = 'Say hi to the team  ·  ' + met.size + '/8'
      if (!drawn && near(p, 55, -19.36) < 4.1) next = 'Draw on the whiteboard'
      if (!scored && near(p, 47, -7) < 3.44) next = 'Score a basket'
      state.hint = 'CPU  ·  ' + next
    }
    if (here && !state.parts.has(5) && near(p, 61.27, -12.56) < 1.91)
      state.hint = 'GPU  ·  Send the robots to work'
    for (const guest of guests) {
      const { human, mark, x, z, i, shadow } = guest
      // Step sideways in the isometric view so the two faces remain visible.
      const d = near(p, x, z),
        side = (x - p.x - z + p.z) * Math.SQRT1_2
      const dir = Math.abs(side) < 0.48 && guest.offset ? Math.sign(guest.offset) : side < 0 ? -1 : 1
      const dodge = dir * clamp(3.24 - d) * clamp(1.72 - Math.abs(side), 0, 1.72) * Math.SQRT1_2
      guest.offset += (dodge - guest.offset) * (1 - Math.exp(-dt * 13))
      const q = human.root.position
      q.set(x + guest.offset, 0.112, z - guest.offset)
      const seated = i === 2
      const typing = clamp((d - 2.27) * 1.48)
      if (seated) {
        // Slide away from the table before swivelling to greet a visitor.
        q.x = 54.89 + clamp(guest.offset * 1.3, -1.24, 1.08)
        q.z = -9.52 - typing * 0.995 - Math.min(0, guest.offset) * 0.65
      }
      const facing =
        d < 2.77 ? Math.atan2(p.x - q.x, p.z - q.z) : seated ? pi : 0.48 + Math.sin(t * 0.96 + i) * 0.44
      human.root.rotation.y += turn(human.root.rotation.y, facing) * (1 - Math.exp(-dt * 12))
      if (seated) {
        swivel.position.set(q.x, 0, q.z)
        swivel.rotation.y = human.root.rotation.y - pi
      }
      shadow.position.x = mark.position.x = q.x
      shadow.position.z = mark.position.z = q.z
      mark.position.y = (seated ? 2.77 : 3) + 0.107 * Math.sin(t * 3 + i)
      const work = seated
        ? typing
        : human.mug
          ? 0.64 + 0.21 * Math.sin(t * 2 + i)
          : i === 1 || i === 5
            ? 0.79
            : 0.11
      human.pose(t + i, 0, 0, i === 7 ? Math.max(0, Math.sin(t * 2)) * 0.707 : 0, work, 0, seated)
      if (human.mug) {
        human.mug.position.copy(human.limbs[1].hand.position)
        human.mug.position.x += 0.19
      }
    }
    const f = (t - shot) / 0.89
    if (f < 1.37) {
      orangeBall.position.set(sx + (45 - sx) * f, 1.45 + 1.345 * f + 8 * f * (1 - f), sz + (-6.78 - sz) * f)
      if (f >= 1 && !scored) {
        scored = true
        say('Three points. Zero witnesses.')
        note(622, 0.27)
        progress()
      }
    } else orangeBall.position.set(47, 0.43, -7)
    key.scale.y = t - last < 0.14 ? 0.22 : 0.43
    for (const [i, { q, block, start }] of bots.entries()) {
      if (start == null) continue
      const u = clamp((t - start) / 1.1)
      q.visible = t >= start
      // Take the side aisle, then drive around the workpiece to a free bay.
      const lane = clamp(u / 0.55)
      const arc = -pi / 2 + clamp((u - 0.55) / 0.45) * (pi / 2 + (i - 1.5) * 0.87)
      q.position.set(
        65.12 + Math.sin(arc) * 1.21 + 0.45 * (1 - lane),
        0.12 + 0.05 * Math.sin(t * 17),
        -10.58 + Math.cos(arc) * 1.21 - 2.84 * (1 - lane),
      )
      block.visible = u === 1
    }
  })
}
