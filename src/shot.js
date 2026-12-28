import { T, clamp } from './toys.js'

// Metres, seconds. The wall is on the negative X side of the court.
export const hoop = { x: 45.32, y: 3.16, z: -7.34, radius: 0.525, tube: 0.036 }
export const board = { x: 44.584, y: 3.55, z: hoop.z, height: 1.65, width: 2.61 }
export const radius = 0.272,
  floor = 0.111
const gravity = 18.6

// A wider timing window for a layup. The marker sweeps back and forth so
// a slow first press or a missed beat never forces an unwanted throw.
export function timing(seconds, distance) {
  const phase = (seconds / 1.14) % 2
  const power = phase > 1 ? 2 - phase : phase
  const sweet = clamp(0.411 + distance * 0.024, 0.458, 0.754)
  const half = clamp(0.136 - distance * 0.008, 0.048, 0.118)
  return { power, sweet, half, error: (0.76 * (power - sweet)) / half }
}

// Solve the velocity once at release. From then on only gravity and contact
// impulses act on the ball, including a possible bank or rim roll.
export function launch(origin, error) {
  const pos = origin.clone()
  const dx = hoop.x - pos.x,
    dz = hoop.z - pos.z
  const range = Math.max(0.01, Math.hypot(dx, dz))
  const apex = Math.max(pos.y + 0.418, hoop.y + 0.843 + range * 0.302)
  const vy = Math.sqrt(2 * gravity * (apex - pos.y))
  const flight = vy / gravity + Math.sqrt((2 * (apex - hoop.y)) / gravity)
  const drift = 0.087 * error + 0.129 * error * Math.abs(error)
  const along = Math.max(0.16, range + clamp(drift, -3.6, 3.8))
  const side = clamp(error * 0.086, -0.73, 0.73)
  const vel = new T.Vector3(
    (dx * along - dz * side) / (range * flight),
    vy,
    (dz * along + dx * side) / (range * flight),
  )
  return { pos, vel, age: 0, scored: false, grounded: false, bank: false, rim: false, contact: '' }
}

function bounce(shot, x, y, z, reach, restitution, kind) {
  const { pos, vel } = shot
  const nx = pos.x - x,
    ny = pos.y - y,
    nz = pos.z - z
  const dist = Math.hypot(nx, ny, nz)
  if (dist >= reach || dist === 0) return
  const correction = (reach - dist) / dist
  pos.x += nx * correction
  pos.y += ny * correction
  pos.z += nz * correction
  const speed = (vel.x * nx + vel.y * ny + vel.z * nz) / dist
  if (speed >= 0) return
  const impulse = (-(1 + restitution) * speed) / dist
  vel.x += impulse * nx
  vel.y += impulse * ny
  vel.z += impulse * nz
  shot[kind] = true
  if (speed < -0.75) shot.contact = kind
}

// Step at 240 Hz to resolve a fast shot against a thin tubular rim.
export function advance(shot, dt) {
  shot.contact = ''
  const { pos, vel } = shot
  const steps = Math.max(1, Math.ceil(dt * 240))
  const h = dt / steps
  for (let i = 0; i < steps; i++) {
    shot.age += h
    const above = pos.y > hoop.y
    pos.addScaledVector(vel, h)
    pos.y -= 0.5 * gravity * h * h
    vel.y -= gravity * h
    bounce(
      shot,
      board.x,
      clamp(pos.y, board.y - board.height / 2, board.y + board.height / 2),
      clamp(pos.z, board.z - board.width / 2, board.z + board.width / 2),
      radius,
      0.69,
      'bank',
    )
    const dx = pos.x - hoop.x,
      dz = pos.z - hoop.z
    const gap = Math.hypot(dx, dz)
    if (gap > 0 && gap < 1) {
      bounce(
        shot,
        hoop.x + (hoop.radius * dx) / gap,
        hoop.y,
        hoop.z + (hoop.radius * dz) / gap,
        radius + hoop.tube,
        0.63,
        'rim',
      )
    }
    if (
      !shot.grounded &&
      above &&
      pos.y <= hoop.y &&
      vel.y < 0 &&
      Math.hypot(pos.x - hoop.x, pos.z - hoop.z) < hoop.radius - radius
    ) {
      shot.scored = true
      vel.x *= 0.29
      vel.z *= 0.29
      vel.y *= 0.79
    }
    if (pos.y < floor + radius) {
      pos.y = floor + radius
      shot.grounded = true
      if (vel.y < -1.09) shot.contact = 'floor'
      vel.y = vel.y < -0.93 ? -vel.y * 0.588 : 0
      const roll = vel.y > 0 ? 0.669 : Math.exp(-4.33 * h)
      vel.x *= roll
      vel.z *= roll
    }
    for (const axis of ['x', 'z']) {
      const wall =
        axis === 'x'
          ? clamp(pos.x, 43.18 + radius, 66.82 - radius)
          : clamp(pos.z, -20.88 + radius, -3.12 - radius)
      if (wall === pos[axis]) continue
      pos[axis] = wall
      vel[axis] *= -0.59
    }
  }
}
