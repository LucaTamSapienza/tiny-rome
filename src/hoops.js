import { T, pi, group, box, shape, span, ball, ease, clamp, turn, mix } from './toys.js'
import { bake, state, shade, hooks, setText } from './set.js'
import { player as p, solid, near } from './ride.js'
import { note } from './sound.js'
import { $ } from './input.js'
import { hoop, board, radius, launch, timing, advance } from './shot.js'

const orange = '#e94419',
  cream = '#fff4d9',
  ink = '#2b2940'
const distance = () => near(p, hoop.x, hoop.z)
function court(floor, inside) {
  const g = group(floor, board.x, 0, board.z)
  const { height: h, width: w, y } = board
  solid(board.x - 0.654, board.z, 1.049, 1.283)
  box(g, ink, -0.694, 0.271, 0, 1.158, 0.331, 1.514, true)
  box(g, '#ae4528', -0.72, 1.621, 0, 0.569, 2.526, 0.748, true)
  span(g, ink, [-0.731, 2.376, 0], [-0.1, 3.717, 0], 0.133)
  box(g, ink, -0.104, y, 0, 0.151, h + 0.116, w + 0.11, true)
  box(g, cream, -0.044, y, 0, 0.069, h, w, true)
  box(g, orange, -0.003, hoop.y + 0.391, 0, 0.032, 0.936, 1.211)
  box(g, cream, 0.014, hoop.y + 0.391, 0, 0.022, 0.763, 1.05)
  box(g, orange, 0.168, hoop.y - 0.084, 0, 0.332, 0.127, 0.323, true)
  const rim = group(floor, hoop.x, hoop.y, hoop.z)
  shape(rim, new T.TorusGeometry(hoop.radius, hoop.tube, 8, 36), orange, 0, 0, 0).rotation.x = pi / 2
  const mesh = group(inside, hoop.x, hoop.y, hoop.z)
  for (let i = 0; i < 14; i++) {
    const a = (pi * i) / 7
    const thread = (r, y, b) => [r * Math.cos(b), y, r * Math.sin(b)]
    for (const s of [-1, 1]) {
      const mid = thread(0.344, -0.396, a + (pi * s) / 7)
      span(mesh, cream, thread(0.521, -0.022, a), mid, 0.012)
      span(mesh, cream, mid, thread(0.308, -0.721, a + (pi * s) / 14), 0.012)
    }
  }
  bake(mesh)
  // Two taped semicircles with a free throw stripe across the lane.
  for (const [r, n, c] of [
    [2.34, 32, orange],
    [5.49, 62, cream],
  ]) {
    const sweep = Math.asin(Math.min(1, 3.98 / r))
    for (let i = 0; i < n; i++) {
      const a = sweep * ((2 * i + 1) / n - 1)
      box(
        floor,
        c,
        hoop.x + r * Math.cos(a),
        0.123,
        hoop.z + r * Math.sin(a),
        0.075,
        0.016,
        ((2 * r * sweep) / n) * 0.949,
      ).rotation.y = -a
    }
  }
  for (const s of [-1, 1]) box(g, cream, 2.659, 0.124, s * 1.72, 5.117, 0.017, 0.068)
  box(g, cream, 5.227, 0.124, 0, 0.076, 0.017, 3.504)
  return mesh
}

function basketball(parent) {
  const g = group(parent)
  ball(g, '#ff630d', 0, 0, 0, radius, radius, radius, true)
  const seam = new T.TorusGeometry(radius - 0.001, 0.009, 4, 32)
  for (const a of [0, pi / 2]) shape(g, seam, ink, 0, 0, 0).rotation.y = a
  for (const s of [-1, 1]) {
    const curve = shape(g, seam, ink, 0, s * 0.119, 0)
    curve.scale.setScalar(0.906)
    curve.rotation.x = pi / 2
  }
  bake(g)
  // The ball covers the palms naturally. It isn't scenery to see through.
  for (const part of g.children) {
    part.material = part.material.clone()
    part.material.stencilWrite = true
    part.material.stencilRef = 1
    part.material.stencilZPass = T.ReplaceStencilOp
  }
  return g
}

// A single ball moves between the coach, the player's hands and free flight.
// A tap starts the meter. A second tap or a held-button release shoots.
export function hoops(floor, inside, coach, score) {
  const net = court(floor, inside),
    model = basketball(inside),
    shadow = shade(inside, 0, 0, 1.32, 1.32, 0.136)
  const from = new T.Vector3(),
    palm = new T.Vector3(),
    coachPalm = new T.Vector3()
  const take = coach.action,
    greet = take.run,
    label = take.label
  const meter = $('aim'),
    band = $('green'),
    pin = $('power')
  const title = coach.person.name?.split(' ')[0] || 'Coach'
  let met = false,
    mode = 'coach',
    charge = null,
    shot,
    trip,
    changed = 0,
    pose = 0,
    report = '',
    until = -1,
    netAt = -1,
    distanceAtRelease
  const action = {
    label: () => (state.time - changed < 0.42 ? 'Catch…' : charge == null ? 'Aim' : 'Shoot'),
    run: press,
  }
  const playing = () => state.office && !p.ride
  function move(next) {
    // At rest the player has already turned to shoot. Keep that planted stance
    // when the hands let go instead of spinning back to the last walking direction.
    if (mode === 'held' && next !== 'coach' && p.speed < 0.32 && state.time - changed > 0.263) {
      p.a += turn(p.a, Math.atan2(hoop.x - p.x, hoop.z - p.z))
      p.yawRate = 0
    }
    from.copy(model.position)
    mode = next
    changed = state.time
    trip = p.trip
    charge = null
  }
  function pickup() {
    if (!playing()) return
    move('held')
    note(192, 0.177, 0.217, 'triangle', 357)
  }
  take.label = () => (met && mode === 'coach' && !p.ride ? 'Take ball' : label())
  take.run = () => {
    if (met && mode === 'coach' && !p.ride) pickup()
    else {
      greet()
      met = true
    }
  }
  function aimable() {
    return distance() >= 2.28 && p.x >= hoop.x
  }
  function press() {
    if (mode !== 'held' || !playing() || state.map || state.ending) return
    if (!aimable()) {
      charge = null
      return
    }
    if (state.time - changed < 0.42) return
    if (charge == null) {
      charge = state.time
      note(215, 0.152, 0.117, 'triangle', 348)
      return
    }
    const error = timing(state.time - charge, distance()).error
    distanceAtRelease = distance()
    shot = launch(model.position, error)
    move('flight')
    report = ''
    until = -1
    note(226, 0.262, 0.151, 'noise', 863)
  }
  function giveBack() {
    if (mode === 'held' && !state.map && !state.ending) move('return')
  }
  $('pass').onclick = giveBack
  hooks.push((code) => {
    if (mode === 'flight' && !shot.grounded && code === 'KeyE') return true
    if (mode !== 'held' || state.ending || state.map) return false
    if (code === 'KeyQ' || code === 'KeyH') {
      giveBack()
      return true
    }
    if (code === 'ReleaseE') {
      if (charge != null && state.time - charge > 0.207) press()
      return true
    }
    return false
  })
  function comment(t) {
    if (shot.scored) {
      netAt = t
      report = shot.bank
        ? 'Off the glass. I’ll count it.'
        : shot.rim
          ? 'That rim likes you.'
          : distanceAtRelease > 5.5
            ? 'From the next desk!'
            : 'All net. Again!'
      note(780, 0.252, 0.37, 'noise', 139)
      score()
    } else {
      report = shot.rim
        ? 'In and out. Try again.'
        : shot.bank
          ? 'Easy on the glass.'
          : 'Aim for the green. Again!'
      note(1651, 0.13, 0.081, 'sine', 2198)
    }
    until = t + 2.057
  }
  function position(t, to) {
    const f = clamp((t - changed) / 0.42)
    model.position.lerpVectors(from, to, f)
    model.position.y += 0.824 * Math.sin(pi * f)
  }
  function flight(t, dt) {
    const done = shot.scored || shot.grounded
    advance(shot, dt)
    model.position.copy(shot.pos)
    model.rotation.z += dt * 6.92
    if (shot.contact === 'floor') note(134, 0.152, 0.224, 'triangle', 59)
    if (shot.contact === 'bank') note(220, 0.168, 0.235, 'triangle', 117)
    if (shot.contact === 'rim') note(551, 0.23, 0.204, 'triangle', 379)
    if (!done && (shot.scored || shot.grounded)) comment(t)
    if (shot.grounded && shot.age > 2.42) move(shot.scored ? 'return' : 'held')
  }
  function coachPose(t) {
    const holding = mode === 'coach' || mode === 'return'
    const cheer = ease((until - t) * 2)
    const actor = coach.model
    const hand = actor.limbs[1].hand
    if (holding) actor.reach(1, 0.46, 1.048 + 0.055 * Math.cos(t * 2.7), 0.416)
    else actor.reach(1, 0.584, 1.379 + cheer * 0.566, 0.29)
    actor.head.rotation.z += cheer * Math.sin(10 * t) * 0.121
    if (mode === 'flight') actor.head.rotation.x -= clamp((model.position.y - 2) * 0.1, 0, 0.34)
    coachPalm.copy(hand.position)
    coachPalm.y += 0.236
    coachPalm.x += 0.115
    actor.root.localToWorld(coachPalm)
  }
  function display(t) {
    const held = mode === 'held'
    meter.hidden = !held
    if (t < until) state.hint = title + '  ·  ' + report
    if (mode === 'flight' && t >= until) state.hint = distanceAtRelease.toFixed(1) + ' m'
    if (!held) return
    const d = distance()
    const aiming = charge != null
    if (t >= until) {
      state.hint = !aimable()
        ? 'Step back in front of the hoop'
        : aiming
          ? 'Release or tap Shoot in the green'
          : 'Hold Aim and release in the green'
    }
    setText('range', d.toFixed(1) + ' m')
    const { sweet, half, power } = timing(aiming ? t - charge : 0, d)
    band.style.left = (sweet - half) * 100 + '%'
    band.style.width = half * 200 + '%'
    pin.style.left = power * 100 + '%'
  }
  return {
    action,
    target: hoop,
    get held() {
      return mode === 'held'
    },
    get watching() {
      return mode === 'held' || (mode === 'flight' && !shot.grounded)
    },
    get hint() {
      if (mode === 'return') return 'Ball on the way back'
      return met ? 'Take the ball from ' + title + ' and score' : 'Say hi to the coach by the hoop'
    },
    step(t, dt) {
      if (!playing() || trip !== p.trip || state.ending) {
        if (mode !== 'coach') {
          move('coach')
          until = -1
          pose = 0
        }
        meter.hidden = true
      }
      if (!state.office) return
      coachPose(t)
      if (mode === 'flight') flight(t, dt)
      if (mode === 'return') {
        position(t, coachPalm)
        if (t - changed > 0.42) move('coach')
      }
      if (mode === 'coach') model.position.copy(coachPalm)
      if (!aimable()) charge = null
      net.scale.y = 1 + 0.386 * Math.sin((t - netAt) * 17) * Math.exp(-5 * (t - netAt))
      display(t)
    },
    // The player is interpolated after simulation. Attach to this frame's palms.
    present(actor, t, dt) {
      const held = mode === 'held',
        follow = mode === 'flight' ? 1 - ease((t - changed) / 0.368) : 0
      if (held || follow > 0) {
        const { root, head, reach } = actor
        const rise = charge == null ? follow : ease((t - charge) / 0.219)
        pose = mix(pose, rise, 1 - Math.exp(-dt * 29))
        const facing = Math.atan2(hoop.x - root.position.x, hoop.z - root.position.z)
        root.rotation.y +=
          turn(root.rotation.y, facing) *
          Math.max(rise, ease(1 - p.speed / 2.5) * ease((t - changed) / 0.263))
        head.rotation.x -= 0.192 * pose
        const handY = 1.167 + 1.014 * pose
        for (const s of [-1, 1]) reach(s, s * 0.243, handY, 0.492 + 0.082 * pose, held ? 1 : follow)
        if (held) {
          palm.set(0, handY + 0.129, 0.537 + 0.081 * pose)
          root.localToWorld(palm)
          position(t, palm)
          model.rotation.set(0.34, root.rotation.y + 0.36, 0.481)
        }
      } else pose = 0
      const q = model.position
      if (mode === 'flight' && !shot.grounded) {
        const gaze = clamp((q.y - 2) / Math.max(distance(), 3), 0, 0.38)
        actor.head.rotation.x -= gaze * (1 - follow) * ease(1 - p.speed / 3)
      }
      shadow.position.set(q.x, 0.136, q.z)
      shadow.scale.setScalar(1.02 + 0.19 * q.y)
    },
  }
}
