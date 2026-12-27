import { T, clamp, ease, mix, pi } from './toys.js'

// Lulù stands before moving forward. The same curve is used for her shoulders
// and the places her paws will land on either side of the street.
export function crossing(t, side) {
  const x = ease((t - 0.9) / 11.2)
  const turn = side * (1 - 2 * x)
  const edge = Math.min(t, 13 - t)
  const rise = ease(edge / 1.49)
  return {
    x: side * 96 * (2 * x - 1),
    z: -49 + 49 * ease((edge - 0.9) / 3.34),
    yaw: mix(0.13 * turn, side * (0.32 + 1.25 * ease((edge - 2.45) / 2.3)), rise),
    curl: turn * (1 - rise),
    rise,
  }
}

function footprint(t, side, across, forward) {
  const a = crossing(t, side)
  return new T.Vector3(
    a.x + across * Math.cos(a.yaw) + forward * Math.sin(a.yaw),
    0,
    a.z - across * Math.sin(a.yaw) + forward * Math.cos(a.yaw),
  )
}

// Diagonal feet share a beat. During stance neither endpoint moves in world
// coordinates. The leg keeps reaching for it as the shoulder travels past.
export function stride(t, side, s, front) {
  const beat = t / 0.87 + (s === front ? 0.5 : 0)
  const phase = beat - Math.floor(beat)
  const swing = clamp((phase - 0.51) / 0.49)
  const at = (beat - phase + 0.255 - (s === front ? 0.5 : 0)) * 0.87
  const foot = (time) => footprint(time, side, s * 6.7, front * 10.1)
  const point = foot(at).lerp(foot(at + 0.87), ease(swing))
  point.y = 6.41 * Math.sin(pi * swing) ** 2
  return point
}

// A step has two endpoints in world space. While a sole carries weight,
// the hips and the heading can change without sliding the shoe around.
export function footfall(root, leg, ankle, phase, stride, run, speed) {
  stride = ease(stride / 0.98)
  const support = mix(0.515, 0.317, run)
  const reach = (1.1 + 1.38 * ease(speed / 4) + 0.92 * run) * support
  const transform = root.quaternion
  const recovery = clamp((phase - support) / (1 - support))
  const arc = Math.sin(pi * recovery)
  const contact = phase < support
  if (!leg.active || phase < leg.phase || leg.plant.distanceToSquared(root.position) > 16) {
    leg.plant.copy(ankle)
    leg.plant.z += reach * (0.5 - Math.min(1, phase / support))
    leg.plant.applyQuaternion(transform).add(root.position)
    leg.heading = root.rotation.y
  }
  leg.active = true
  leg.contact = contact && stride === 1
  const point = leg.plant.clone()
  if (!contact) {
    const target = ankle.clone()
    target.z += reach * (0.5 + (1 - phase) / support)
    target.applyQuaternion(transform).add(root.position)
    point.lerp(target, ease(recovery))
    point.y += (0.22 + 0.24 * run) * arc ** 2 * (1.15 - 0.49 * recovery)
  }
  point.sub(root.position).applyQuaternion(transform.clone().invert())
  ankle.lerp(point, stride)
  leg.foot.rotation.y = (leg.heading - root.rotation.y) * (1 - ease(recovery)) * stride
  leg.foot.rotation.x = (0.24 + 0.5 * run) * arc ** 2 * Math.sin(pi * (recovery + 0.35)) * stride
}
