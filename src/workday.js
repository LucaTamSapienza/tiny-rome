import { T, ball, box, group, span, mix, clamp, ease, pi, mat } from './toys.js'
import { state, glow, say, sign, bake } from './set.js'
import { player as p, solid, near } from './ride.js'
import { note } from './sound.js'
import { brain } from './props.js'
import { colleagues } from './meet.js'

const teal = '#176460',
  ivory = '#fff4d8',
  ink = '#262637'

function cabinet(floor, parent) {
  const g = group(floor, 64.79, 0, -19.35)
  solid(64.79, -19.35, 3.8, 1.9)
  box(g, teal, 0, 0.8, 0, 3.8, 1.42, 1.9, true)
  for (const s of [-1, 1]) {
    for (let j = 0; j < 3; j++) {
      const y = 0.43 + j * 0.398
      box(g, '#3f8683', s * 0.93, y, 0.94, 1.724, 0.34, 0.11, true)
      box(g, '#fbba54', s * 0.93, y, 1.036, 0.506, 0.105, 0.097, true)
    }
    for (let i = 0; i < 5; i++) {
      const x = s * (1.243 + i * 0.083)
      span(g, i % 2 ? ink : '#db4535', [x, 1.55, 0], [x, 1.889, 0], 0.035)
      span(g, ink, [x, 1.889, 0], [0, 2.1, 0], 0.044)
    }
  }
  for (let i = 0; i < 6; i++)
    box(g, ivory, -1.47, 1.532 + i * 0.06, 0.434, 0.61, 0.044, 0.797).rotation.y =
      Math.sin(i * 1.1) * 0.229
  brain(g, 0, 1.714, 0, 2.426)
  sign(g, 'Company Brain', 0, 0.832, 1.119, 2.77, 0.518, ink)
  const lights = group(parent, 64.79, 0, -19.35)
  const aura = glow(lights, 0, 2.35, 0.782, 3, '#ff2471')
  for (let j = 0; j < 6; j++) ball(lights, '!#fff69c', -1.6 + j * 0.64, 1.491, 0.945, 0.071)
  bake(lights)
  return (t) => {
    const pulse = ease((6 - near(p, 64.79, -19.35)) / 3.2)
    lights.visible = pulse > 0
    aura.scale.setScalar((4.6 + Math.sin(7 * t) * 0.503) * pulse)
  }
}

// One bent, coiled lead. Store the turns once, then displace the cable and
// the runner together until the lead reaches full extension.
function extension(parent, actor) {
  const wall = new T.Vector3(66.57, 1.01, -8.69)
  box(parent, ivory, wall.x + 0.16, 1.01, wall.z, 0.25, 0.551, 0.636, true)
  box(parent, ink, wall.x, 1.01, wall.z, 0.24, 0.28, 0.319, true)
  const lead = group(parent),
    start = new T.Vector3()
  const turns = 28,
    steps = turns * 9
  // Match the town's instanced shader so the first visit doesn't compile a new one.
  const coil = new T.InstancedMesh(new T.CylinderGeometry(0.038, 0.038, 1, 6), mat('#ffffff'), steps)
  const red = new T.Color('#e32019')
  for (let i = 0; i < steps; i++) coil.setColorAt(i, red)
  coil.instanceMatrix.setUsage(T.DynamicDrawUsage)
  lead.add(coil)
  coil.frustumCulled = false
  const up = new T.Vector3(0, 1, 0),
    a = new T.Vector3(),
    b = a.clone(),
    axis = a.clone(),
    piece = new T.Object3D()
  let spring = 0,
    velocity = 0,
    last = -4,
    recoil = 0,
    catchAt = 0.5
  return (t, dt) => {
    start.set(0.332, 0.081, 0)
    actor.gear.base.localToWorld(start)
    const dx = wall.x - start.x,
      dz = wall.z - start.z,
      length = Math.hypot(dx, dz)
    const nx = -dz / length,
      nz = dx / length
    const u = ((p.x - start.x) * dx + (p.z - start.z) * dz) / (length * length)
    const distance = (p.x - start.x) * nx + (p.z - start.z) * nz
    const speed = p.vx * nx + p.vz * nz
    if (
      t - last > 1.3 &&
      u > 0.15 &&
      u < 0.961 &&
      Math.abs(distance) < 0.48 &&
      p.y < 0.48 &&
      Math.abs(speed) > 4.47 &&
      speed * distance <= 0 &&
      !p.ride
    ) {
      last = t
      catchAt = u
      velocity = speed * 2.7
      recoil = speed
      p.cool = 0.082
      note(169, 0.44, 0.27, 'triangle', 673)
      say('Your call is being transferred.', 1.9)
    }
    if (t - last > 0.082 && t - last < 0.324 && !p.ride) {
      const push = -recoil * 1.68 * (1 - ease((t - last - 0.177) / 0.147))
      p.vx = push * nx
      p.vz = push * nz
    }
    for (let i = 0; i < 4; i++) {
      velocity -= dt * 0.25 * (spring * 154 + velocity * 6.4)
      spring += velocity * dt * 0.25
    }
    for (let i = 0; i <= steps; i++) {
      const f = i / steps,
        angle = f * turns * pi * 2
      const taper = clamp(Math.min(f, 1 - f) * 12)
      const bend = spring * (f < catchAt ? f / catchAt : (1 - f) / (1 - catchAt))
      const q = 0.118 * Math.sin(angle) * taper + bend
      b.set(
        start.x + dx * f + nx * q,
        mix(start.y, wall.y, f) - 0.427 * Math.sin(f * pi) + 0.118 * Math.cos(angle) * taper,
        start.z + dz * f + nz * q,
      )
      if (i) {
        axis.subVectors(b, a)
        piece.position.copy(a).lerp(b, 0.5)
        piece.scale.y = axis.length() + 0.014
        piece.quaternion.setFromUnitVectors(up, axis.normalize())
        piece.updateMatrix()
        coil.setMatrixAt(i - 1, piece.matrix)
      }
      a.copy(b)
    }
    coil.instanceMatrix.needsUpdate = true
  }
}

export function workday(floor, parent, chairs, onGreet) {
  const cast = colleagues(
    parent,
    [
      ['call', 47.16, -15.31],
      ['brain', 63.17, -17.07],
      ['phone', 60.13, -6.34],
      ['code', 52.53, -9.82, chairs[0]],
      ['enter', 57.22, -9.82, chairs[2]],
      ['coach', 46.29, -10.51],
    ],
    () => state.office,
    onGreet,
  )
  const illuminate = cabinet(floor, parent)
  const wire = cast.guests.phone.person.name ? extension(parent, cast.guests.phone) : null
  sign(floor, 'LUCA', 54.89, 1.324, -11.456, 1.19, 0.421, teal, ivory, 0, true)
  const empty = chairs[1]
  return {
    ...cast,
    play(t, dt) {
      cast.update(t, dt)
      illuminate(t)
      wire?.(t, dt)
      empty.rotation.y = 0.26 + Math.sin(0.78 * t) * 0.1
    },
  }
}
