import { T, box, ball, tube, group, span, clamp, ease, pi, turn } from './toys.js'
import { footfall } from './stride.js'
import { player, bike } from './ride.js'

const navy = '#202856',
  ash = '#a6c4e3',
  ink = '#301e2b',
  cream = '#fff3dd'
const V = (...xyz) => new T.Vector3(...xyz)
const up = V(0, 1, 0)
function fit(m, a, b) {
  const axis = b.clone().sub(a)
  m.scale.y = axis.length() + 0.085
  m.quaternion.setFromUnitVectors(up, axis.normalize())
  m.position.copy(a).lerp(b, 0.5)
}
export function person(parent, look = {}) {
  const { skin = '#ffaf70', hair = '#342029', shirt = navy, pants = ash, style = 0 } = look
  const root = group(parent),
    body = group(root, 0, 1, 0),
    head = group(body, 0, 1, 0)
  box(body, shirt, 0, 0.33, 0, 0.65, 0.73, 0.43, true)
  box(body, pants, 0, -0.045, 0, 0.58, 0.21, 0.43, true)
  box(body, shirt, 0, 0.03, 0, 0.68, 0.105, 0.46, true)
  tube(body, skin, 0, 0.72, 0, 0.15, 0.25)
  for (let i = 0; i < 2; i++) ball(body, cream, 0, 0.52 - i * 0.083, 0.225, 0.022)
  box(head, skin, 0, 0, 0, 0.69, 0.69, 0.61, true)
  ball(head, skin, 0, -0.13, 0.06, 0.36, 0.25, 0.29, true)
  ball(head, skin, 0, -0.08, 0.354, 0.047, 0.045, 0.04)
  const mouth = group(head, 0, -0.19, 0.339)
  for (const s of [-1, 1])
    box(mouth, ink, s * 0.035, 0, 0, 0.08, 0.019, 0.018, true).rotation.z = s * 0.32
  const locks = group(head),
    helmet = group(head),
    eyes = group(head)
  if (!look.cut) {
    ball(locks, hair, 0, 0.278, -0.055, 0.474, 0.292, 0.437)
    box(locks, hair, 0, 0.06, -0.255, 0.764, 0.59, 0.26, true)
    for (let i = 0; i < 6; i++) {
      const m = ball(
        locks,
        i === 2
          ? '#ffffff' === hair
            ? hair
            : new T.MeshLambertMaterial({ color: new T.Color(hair).multiplyScalar(1.38) })
          : hair,
        -0.33 + i * 0.126,
        0.263 + 0.085 * Math.sin(2 + i * 0.97),
        0.265,
        0.17,
        0.148,
        0.154,
      )
      m.rotation.z = -0.49
    }
    if (style === 1 || style === 5) ball(locks, hair, 0, 0.44, -0.34, 0.31)
    if (style === 2 || style === 6) box(locks, hair, 0, -0.11, -0.26, 0.86, 1.08, 0.52, true)
    if (style === 3 || style === 7) box(head, hair, 0, -0.248, 0.07, 0.718, 0.27, 0.54, true)
    if (style === 4 || style === 6)
      for (let i = 0; i < 10; i++)
        ball(locks, hair, 0.36 * Math.sin(i * 2), 0.36, 0.3 * Math.cos(i * 2), 0.22)
    ball(helmet, '#1b1b2b', 0, 0.154, -0.053, 0.52, 0.464, 0.504, true)
    box(helmet, '#232235', 0, 0.092, 0.402, 0.96, 0.095, 0.19, true)
    for (let i = -6; i < 7; i++)
      box(
        helmet,
        '#e0ff35',
        -0.163,
        0.154 + 0.45 * Math.cos(i * 0.216),
        -0.053 + 0.483 * Math.sin(i * 0.216),
        0.079,
        0.024,
        0.111,
      ).rotation.x = i * 0.216
  }
  const limbs = []
  for (const s of [-1, 1]) {
    const x = s * 0.155
    ball(head, skin, s * 0.358, -0.042, 0, 0.081, 0.11, 0.075)
    ball(eyes, ink, x, 0, 0.318, 0.041, 0.069, 0.032, true)
    ball(eyes, '!#fff5d5', x - 0.013, 0.025, 0.345, 0.013)
    box(head, hair, x, 0.103, 0.313, 0.141, 0.032, 0.031, true).rotation.z =
      s * (look.smile ? -0.21 : 0.12)
    box(body, shirt, s * 0.105, 0.652, 0.201, 0.19, 0.16, 0.086, true).rotation.z = s * 0.65
    if (!look.cut) {
      ball(locks, hair, s * 0.349, 0.11, -0.035, 0.095, 0.245, 0.27)
      ball(helmet, ink, s * 0.395, 0, -0.048, 0.09, 0.228, 0.243)
      ball(helmet, '#d7e83c', s * 0.477, 0, 0.012, 0.02, 0.092, 0.09)
    }
    if (look.glasses) {
      const ring = new T.TorusGeometry(0.117, 0.017, 5, 12)
      const frame = new T.Mesh(ring, new T.MeshLambertMaterial({ color: ink }))
      head.add(frame)
      frame.position.set(x, 0, 0.369)
      box(head, ink, 0, 0, 0.37, 0.09, 0.024, 0.024)
    }
    const link = (c, w) => box(root, c, 0, 0, 0, w, 0.4, w, true)
    const foot = group(root)
    box(foot, cream, 0, 0, 0.049, 0.297, 0.207, 0.456, true)
    box(foot, '#e0d4c8', 0, -0.076, 0.05, 0.304, 0.072, 0.46, true)
    box(foot, pants, 0, 0.132, 0, 0.296, 0.107, 0.316, true)
    limbs.push({
      s,
      foot,
      thigh: link(pants, 0.27),
      shin: link(pants, 0.292),
      arm: link(shirt, 0.202),
      sleeve: link(shirt, 0.19),
      shoulder: V(),
      hand: ball(root, skin, 0, 0, 0, 0.111, 0.139, 0.118, true),
      plant: V(),
      phase: 0,
    })
  }
  for (const limb of limbs) limb.hand.name = 'palm' + limb.s
  function pose(
    t,
    u = 0,
    stride = 0,
    jump = 0,
    work = 0,
    step = 0,
    seated = false,
    speed = 4,
    lean = 0,
    lift = 0,
  ) {
    const run = ease((speed - 4) / 3)
    const beat = 2 * pi * step
    const weight = stride * (1 - jump)
    const bob = -Math.cos(beat * 2 - 2.4) * weight * (0.034 + run * 0.041)
    const twist = Math.cos(beat - 0.42) * weight
    body.position.x = 0.038 * Math.sin(beat) * weight
    body.position.y = 1.025 + 0.171 * u + bob + 0.012 * Math.sin(3 * t) - 0.041 * weight
    body.rotation.set(
      0.145 * u + (0.1 + 0.18 * run) * stride + lift * 0.49,
      (0.117 + 0.089 * run) * twist,
      -0.035 * twist - lean * (0.13 - 0.08 * u),
    )
    if (seated) {
      body.position.y = 0.846
      body.rotation.x = 0.139 * work
    }
    head.rotation.x =
      -0.14 - 0.09 * u + 0.06 * Math.sin(t * 2) - 0.172 * stride + 0.18 * lift - 0.39 * bob
    head.rotation.y =
      (1 - stride) * (1 - u) * 0.25 * Math.sin(t * 1.6) - body.rotation.y * 0.71 + lean * 0.23
    head.rotation.z = -body.rotation.z * 0.58 + 0.124 * lean * u
    eyes.scale.y = 1 - 0.94 * Math.sin(pi * clamp((t % 3.8) / 0.148))
    mouth.rotation.z = jump ? pi : 0
    locks.visible = u < 0.87
    helmet.visible = !locks.visible
    for (const l of limbs) {
      const s = l.s,
        phase = (step + (s < 0 ? 0.5 : 0)) % 1,
        swing = -Math.cos(phase * 2 * pi - 0.34)
      const ankle = V(s * 0.16, 0.112 + 0.29 * jump, 0.025 + jump * s * 0.29)
      l.foot.rotation.set(0, 0, 0)
      l.contact = false
      if (weight > 0.002 && u === 0) {
        footfall(root, l, ankle, phase, weight, run, speed)
      } else l.active = false
      l.phase = phase
      ankle.lerp(V(0.259 * s, 0.531, 0.52), u)
      ankle.y += Math.sin(pi * u) * (s > 0 ? 0.5 : 0.84)
      const hip = V(s * 0.151 + body.position.x, body.position.y - 0.035, 0.043 * twist * s)
      const knee = hip.clone().lerp(ankle, 0.5)
      knee.z +=
        Math.max(0.035, Math.sqrt(Math.max(0, 0.198 - hip.distanceToSquared(ankle) * 0.25))) * 0.69 +
        0.17 * u
      knee.x += s * u * 0.1
      if (seated) {
        knee.set(s * 0.178, 0.75, 0.454)
        ankle.set(s * 0.199, 0.114, 0.56)
      }
      fit(l.thigh, hip, knee)
      fit(l.shin, knee, ankle)
      l.foot.position.copy(ankle)
      const shoulder = l.shoulder
        .set(s * 0.357, 0.552, 0)
        .applyQuaternion(body.quaternion)
        .add(body.position)
      const pump = stride * (1 - jump * 0.72)
      const hand = V(
        0.405 * s + body.position.x - lean * 0.06 * pump,
        0.916 + bob + pump * (swing ** 2 * 0.1 + run * (0.32 + 0.156 * swing)),
        0.07 + (swing * (0.44 + run * 0.045) + run * 0.124) * pump,
      )
      hand.y += jump * 0.53 + work * (0.58 + 0.1 * s * Math.sin(t * 5))
      hand.z += work * 0.46
      if (seated)
        hand.set(s * 0.247, 1.128 + work * (0.2 + 0.048 * s * Math.sin(16 * t)), 0.426 + work * 0.345)
      hand.lerp(V(0.461 * s, 1.56, 0.912), ease(u * 1.48))
      const elbow = shoulder.clone().lerp(hand, 0.52)
      elbow.z -= 0.105 + 0.193 * pump * run
      elbow.x += s * (0.035 + 0.13 * u)
      elbow.y -= 0.14 * (u + work) + 0.111 * pump * (run + swing * 0.4)
      fit(l.arm, shoulder, elbow)
      fit(l.sleeve, elbow, hand)
      l.hand.position.copy(hand)
    }
  }
  pose(1)
  // Override the swing after posing, in the same local space as the prop.
  function reach(side, x, y, z, weight = 1) {
    const l = limbs[side < 0 ? 0 : 1]
    const palm = l.hand.position.lerp(V(x, y, z), weight)
    const elbow = l.shoulder.clone().lerp(palm, 0.49)
    elbow.x += side * 0.117
    elbow.y -= 0.17 + 0.18 * clamp(y - 1.32)
    elbow.z -= 0.08
    fit(l.arm, l.shoulder, elbow)
    fit(l.sleeve, elbow, palm)
  }
  return { root, head, limbs, pose, body, locks, mouth, eyes, reach }
}

export function scooter(parent, color = '#bec5cf', full = true) {
  const root = group(parent),
    hull = group(root, 0, 0.37, -0.914),
    g = group(hull, 0, -0.37, 0.914)
  const rubber = '#221e2f',
    steel = '#656778',
    white = '#e5ebed',
    lit = '!#fffbc1',
    wheels = []
  for (const s of [-1, 1]) {
    const wheel = group(g, 0, 0.391, s * 0.914)
    wheels.push(wheel)
    const tire = new T.Mesh(
      new T.TorusGeometry(0.316, 0.084, 8, 24),
      new T.MeshLambertMaterial({ color: rubber }),
    )
    wheel.add(tire)
    tire.rotation.y = pi / 2
    tire.castShadow = true
    tube(wheel, steel, 0, 0, 0, 0.137, 0.156, 1, 16).rotation.z = pi / 2
    for (let i = 0; i < 5; i++)
      box(wheel, rubber, 0, 0, 0, 0.097, 0.545, 0.044).rotation.x = (i * pi) / 5
    span(g, steel, [s * 0.121, 0.39, 0.914], [s * 0.121, 0.98, 0.726], 0.051)
    box(g, rubber, s * 0.461, 1.56, 0.64, 0.257, 0.081, 0.089, true).name = 'grip' + s
    span(g, rubber, [0, 1.56, 0.789], [s * 0.457, 1.56, 0.64], 0.043)
    span(g, steel, [s * 0.31, 1.56, 0.76], [s * 0.523, 1.849, 0.788], 0.021)
    ball(g, rubber, s * 0.537, 1.852, 0.79, 0.116, 0.102, 0.056)
    ball(g, white, s * 0.537, 1.852, 0.76, 0.089, 0.073, 0.043)
    ball(g, lit, s * 0.242, 1.064, 1.032, 0.078, 0.199, 0.06).rotation.z = -s * 0.32
  }
  box(g, color, 0, 0.315, 0, 0.725, 0.173, 1.542, true)
  box(g, rubber, 0, 0.411, 0.197, 0.648, 0.061, 0.783, true)
  box(g, color, 0, 0.756, -0.695, 0.679, 0.53, 1.27, true).rotation.x = 0.12
  box(g, rubber, 0, 0.999, -0.596, 0.689, 0.215, 1.159, true).rotation.x = 0.092
  ball(g, steel, 0.294, 0.437, -0.757, 0.142, 0.133, 0.631)
  box(g, '!#ff3624', 0, 0.907, -1.34, 0.526, 0.136, 0.083, true)
  box(g, white, 0, 0.68, -1.341, 0.35, 0.209, 0.04)
  if (full) {
    box(g, '#3953a7', 0.15, 0.68, -1.364, 0.044, 0.204, 0.007)
    // A fictional 125 plate in three miniature seven-segment digits.
    const segments = [
      [0, 1],
      [1, 0.5],
      [1, -0.5],
      [0, -1],
      [-1, -0.5],
      [-1, 0.5],
      [0, 0],
    ]
    for (const [i, digit] of ['12', '01346', '02356'].entries()) {
      for (const k of digit) {
        const [x, y] = segments[k]
        box(
          g,
          navy,
          0.071 - i * 0.093 - x * 0.028,
          0.68 + y * 0.066,
          -1.364,
          x ? 0.013 : 0.067,
          x ? 0.072 : 0.013,
          0.008,
        )
      }
    }
  }
  box(g, color, 0, 0.929, 0.805, 0.727, 1.019, 0.328, true).rotation.x = -0.201
  tube(g, rubber, 0, 1.205, 0.963, 0.017, 0.452, 13, 3).rotation.x = -0.26
  ball(g, color, 0, 1.56, 0.818, 0.379, 0.218, 0.221)
  ball(g, rubber, 0, 1.57, 0.96, 0.25, 0.173, 0.12)
  ball(g, lit, 0, 1.583, 1.011, 0.209, 0.126, 0.112)
  ball(g, color, 0, 0.787, 0.973, 0.175, 0.094, 0.546)
  if (full) {
    box(g, rubber, 0, 1.316, -1.245, 0.844, 0.372, 0.714, true)
    box(g, color, 0, 1.48, -1.241, 0.85, 0.222, 0.719, true)
    box(g, '!#f73835', 0, 1.327, -1.6, 0.6, 0.078, 0.039)
  }
  return { root, hull, g, wheels }
}
// The target has an opaque background. Reserve its alpha channel for
// hidden fragments so the final pass can outline their combined shape.
const amber = new T.MeshBasicMaterial({
  color: '#ffeb76',
  fog: false,
  transparent: true,
  opacity: 0.22,
  blending: T.CustomBlending,
  blendSrc: T.SrcAlphaFactor,
  blendDst: T.OneMinusSrcAlphaFactor,
  blendSrcAlpha: T.ZeroFactor,
  blendDstAlpha: T.ZeroFactor,
  depthFunc: T.GreaterDepth,
  depthWrite: false,
  stencilWrite: true,
  stencilFunc: T.EqualStencilFunc,
  stencilRef: 0,
  stencilZPass: T.InvertStencilOp,
})
// Inverting a fresh pixel leaves 255 for the hidden surface. A heading
// printed on that ink never touches visible clothing or the scenery.
const pointer = new T.MeshBasicMaterial({
  color: '#143341',
  fog: false,
  transparent: true,
  depthTest: false,
  depthWrite: false,
  stencilWrite: true,
  stencilFunc: T.EqualStencilFunc,
  stencilRef: 255,
})
const dart = new T.Shape()
dart.moveTo(0, -0.44)
dart.lineTo(0.309, 0.304)
dart.lineTo(0, 0.139)
dart.lineTo(-0.309, 0.304)
dart.closePath()
const compass = new T.ShapeGeometry(dart)
export function heading(parent) {
  const g = group(parent)
  g.renderOrder = 5
  const arrow = new T.Mesh(compass, pointer)
  arrow.rotation.x = -pi / 2
  g.add(arrow)
  return g
}
export function silhouette(root) {
  const paints = new Map(),
    opaque = []
  root.traverse((node) => {
    node.renderOrder = 2
    if (!node.isMesh || node.material.transparent) return
    const base = node.material
    if (!paints.has(base)) {
      const paint = base.clone()
      paint.stencilWrite = true
      paint.stencilRef = 1
      paint.stencilZPass = T.ReplaceStencilOp
      paints.set(base, paint)
    }
    node.material = paints.get(base)
    opaque.push(node)
  })
  for (const node of opaque) {
    const trace = node.clone(false)
    trace.material = amber
    if (trace.isInstancedMesh) trace.instanceColor = null
    trace.name = ''
    trace.position.setScalar(0)
    trace.quaternion.identity()
    trace.scale.setScalar(1)
    trace.castShadow = trace.receiveShadow = false
    trace.renderOrder = 4
    node.add(trace)
  }
}

export function heroes(scene) {
  const luca = person(scene),
    sym = scooter(scene),
    fifty = scooter(scene, '#252231', false)
  for (const model of [luca, sym, fifty]) silhouette(model.root)
  const bearing = heading(scene)
  let prev = false,
    attention = 0
  return (t, dt, p = player, guest, game) => {
    const u = ease(p.seat),
      a = luca.root
    const wheelie = p.pitch
    sym.root.visible = p.vehicle !== 'Panda' && p.vehicle !== 'Peugeot 50'
    fifty.root.visible = p.vehicle === 'Peugeot 50'
    a.visible = p.vehicle !== 'Panda' || u < 0.79
    const chassis = p.ride ? p : bike
    sym.root.position.set(chassis.x, chassis.y || 0, chassis.z)
    sym.root.rotation.y = chassis.a
    sym.hull.rotation.set(-wheelie, 0, -p.lean * 0.42 * u)
    fifty.root.position.copy(sym.root.position)
    fifty.root.rotation.copy(sym.root.rotation)
    fifty.hull.rotation.copy(sym.hull.rotation)
    if (p.ride) {
      for (const model of [sym, fifty])
        for (const w of model.wheels) w.rotation.x += (dt * p.speed) / 0.397
    }
    if (p.ride && !prev) {
      player.start = { x: a.position.x, y: a.position.y, z: a.position.z, a: a.rotation.y }
    }
    const from = p.ride ? player.start : p
    sym.g.updateWorldMatrix(true, false)
    const seat = sym.g.localToWorld(V(0, 0, -0.272))
    a.position.set(from.x, from.y, from.z).lerp(seat, u)
    a.position.y += Math.sin(pi * u) * 0.24
    a.rotation.set(-wheelie * u, from.a + turn(from.a, chassis.a) * u, sym.hull.rotation.z * u, 'YXZ')
    luca.pose(
      t,
      u,
      p.gait * (1 - u),
      ease((p.y - p.floor) * 1.5),
      0,
      p.cycle,
      false,
      p.speed,
      p.lean,
      wheelie,
    )
    // Follow the speaker with the eyes and shoulders, without steering the feet.
    const gaze = guest && !p.ride ? turn(a.rotation.y, Math.atan2(guest.x - p.x, guest.z - p.z)) : 0
    attention +=
      (clamp(gaze, -1.34, 1.34) * ease(1 - p.speed / 2) - attention) * (1 - Math.exp(-dt * 11))
    luca.body.rotation.y += attention * 0.25
    luca.head.rotation.y += attention * 0.61
    game?.present(luca, t, dt)
    bearing.visible = a.visible
    luca.head.getWorldPosition(bearing.position)
    bearing.rotation.y = a.rotation.y
    prev = p.ride
    return a.position
  }
}
