import { clamp, turn, mix, ease } from './toys.js'
export const home = [-80.5, 26.8]
export const player = {
  x: home[0],
  z: home[1],
  y: 0,
  vy: 0,
  a: 0.3,
  vx: 0,
  vz: 0,
  speed: 0,
  lean: 0,
  yawRate: 0,
  pitch: 0,
  pitchRate: 0,
  precision: 0,
  cycle: 0,
  gait: 0,
  floor: 0,
  ride: false,
  seat: 0,
  boost: false,
  brake: false,
  distance: 0,
}
const stand = { x: 2.15, z: -1.45, a: 1.75 }
export const bike = { x: home[0] + stand.x, z: home[1] + stand.z, a: stand.a }
export function near(o, x, z) {
  return Math.hypot(o.x - x, o.z - z)
}
export const blocks = []
export function solid(x, z, w, d, hit) {
  const b = { x, z, w: w / 2, d: d / 2, hit, live: true }
  blocks.push(b)
  return b
}
export function warp(x, z) {
  player.launch = 0
  player.precision = 0
  player.seat = Number(player.ride)
  player.cool = 0
  player.boost = player.brake = false
  player.lean = player.yawRate = player.pitch = player.pitchRate = player.gait = player.floor = 0
  player.trip = (player.trip || 0) + 1
  Object.assign(player, { x, z, y: 0, vy: 0, vx: 0, vz: 0, speed: 0 })
  Object.assign(bike, {
    y: 0,
    x: x + (player.ride ? 0 : stand.x),
    z: z + (player.ride ? 0 : stand.z),
    a: player.ride ? player.a : stand.a,
  })
}
export function mount() {
  const p = player
  if (p.seat !== Number(p.ride)) return
  if (p.ride) {
    p.ride = false
    const gap = p.vehicle === 'Panda' ? 1.86 : 1.4
    p.x += Math.cos(bike.a) * gap
    p.z -= Math.sin(bike.a) * gap
  } else if (near(player, bike.x, bike.z) < 3.3) {
    p.ride = true
    p.x = bike.x
    p.z = bike.z
    p.a = bike.a
  } else return
  p.vx = p.vz = p.yawRate = p.speed = p.gait = 0
  p.boost = p.brake = false
}
function collide(p) {
  for (const b of blocks) {
    if (!b.live) continue
    const dx = p.x - b.x,
      dz = p.z - b.z,
      r = p.ride ? (p.vehicle === 'Panda' ? 1.09 : 0.58) : 0.37
    const ax = b.w + r - Math.abs(dx),
      az = b.d + r - Math.abs(dz)
    if (ax <= 0 || az <= 0 || b.hit?.(p, b)) continue
    if (!b.hit && ax < az && Math.abs(p.vz) < 0.5) p.vz = (dz < 0 ? -1 : 1) * p.speed * 0.56
    if (!b.hit && az <= ax && Math.abs(p.vx) < 0.5) p.vx = (dx < 0 ? -1 : 1) * p.speed * 0.56
    if (ax < az) {
      p.x += ax * (dx < 0 ? -1 : 1)
      p.vx = 0
    } else {
      p.z += az * (dz < 0 ? -1 : 1)
      p.vz = 0
    }
  }
}
// Render between the last two fixed steps even on a variable-refresh display.
// Never feed a fractional position back to the collision solver.
const channels = ['x', 'y', 'z', 'a', 'seat', 'vx', 'vz', 'lean', 'pitch', 'speed', 'cycle', 'gait']
const previous = {},
  sample = {}
export function presentation(alpha) {
  const p = player
  if (previous.ride !== p.ride || previous.trip !== p.trip || near(previous, p.x, p.z) > 1) return p
  Object.assign(sample, p)
  for (const key of channels) sample[key] = mix(previous[key], p[key], alpha)
  return sample
}

function balance(p, dt, raised) {
  const twoWheels = p.ride && p.vehicle !== 'Panda' && !p.brake && p.seat === 1
  const lift = raised ? 0.38 + 0.37 * ease(p.speed / 7) : p.boost ? 0.18 * ease(p.speed / 12) : 0
  const target = twoWheels ? lift * (1 - 0.29 * Math.abs(p.lean)) : 0
  // Torque around the rear axle, with a damped landing when the brake bites.
  const rate = p.brake ? 17 : 11
  p.pitchRate += dt * (rate * rate * (target - p.pitch) - rate * 1.49 * p.pitchRate)
  p.pitch = Math.max(0, p.pitch + dt * p.pitchRate)
  if (p.pitch === 0) p.pitchRate = 0
}

export function drive(dt, input, ground, fall) {
  const p = player
  previous.ride = p.ride
  previous.trip = p.trip
  for (const key of channels) previous[key] = p[key]
  balance(p, dt, input.wheelie)
  if (p.coffee > 0) p.coffee = Math.max(0, p.coffee - dt)
  if (p.launch) {
    p.launch += dt / 3.5
    const f = Math.min(p.launch, 1)
    Object.assign(p, {
      x: -106 + 177 * f,
      z: 47 - 16 * f,
      y: Math.sin(Math.PI * f) * 32,
      a: 1.67,
      speed: 0,
      vx: 0,
      vz: 0,
    })
    if (p.ride) Object.assign(bike, { x: p.x, z: p.z, y: p.y, a: p.a })
    if (f === 1) p.launch = 0
    return
  }
  p.seat = clamp(p.seat + (p.ride ? 1 : -1) * dt * 1.7)
  if (p.seat !== Number(p.ride)) return
  if (p.cool > 0) {
    p.cool -= dt
    return
  }
  const { x, z, fast, space } = input
  const mag = Math.hypot(x, z)
  p.boost = fast && mag > 0.1
  p.brake = space && p.ride
  if (space && !p.ride && p.y <= (p.floor || 0)) p.vy = 7.6
  const error = mag ? turn(p.a, Math.atan2(x, z)) : 0
  // Keep the chosen side of a U-turn when a stick jitters around 180 degrees.
  const steer = Math.abs(error) > 3.04 && Math.abs(p.yawRate) > 1 ? Math.sign(p.yawRate) * Math.PI : error
  const rate = p.ride ? 9.4 - 4.1 * ease(p.speed / 20) : 16
  const requested = rate * Math.tanh((steer * (p.ride ? 10 : 18)) / rate)
  p.yawRate += (requested - p.yawRate) * (1 - Math.exp(-dt * (p.ride ? 24 : 47)))
  p.a += dt * p.yawRate
  const bank = clamp(p.yawRate / (p.ride ? 5.6 : 12), -1, 1) * ease(p.speed / (p.ride ? 8 : 4))
  p.lean += (bank - p.lean) * (1 - Math.exp(-dt * 10))

  const model = p.vehicle === 'Peugeot 50' ? 0.61 : p.vehicle === 'Panda' ? 0.78 : 1
  // In the search area, use a lower gear and a shorter coast. Boost still
  // has its normal range, including on the timed circuit.
  const crawl = p.ride && !p.boost ? p.precision : 0
  const throttle = p.ride
    ? model * (p.boost ? (p.coffee > 0 ? 40 : 20) : 11 - 4.65 * crawl)
    : p.boost
      ? 7
      : 4
  const speed = p.brake ? 0 : mag * throttle * (1 - 0.86 * ease((Math.abs(steer) - 0.52) / 2.26))
  const grip = p.ride ? (p.brake ? 3.85 : mag ? 5.65 : 3.4) : mag ? 14.5 : 17
  const traction = 1 - Math.exp(-dt * (grip + crawl * 2.5))
  // On foot the hips can pivot independently of the direction of travel.
  const heading = p.a + (p.ride ? 0 : steer * 0.74)
  p.vx += (Math.sin(heading) * speed - p.vx) * traction
  p.vz += (Math.cos(heading) * speed - p.vz) * traction
  const ox = p.x,
    oz = p.z
  p.x += p.vx * dt
  p.z += p.vz * dt
  p.vy -= 20 * dt
  p.floor = ground(p.x, p.z)
  p.y = Math.max(p.floor, p.y + p.vy * dt)
  if (p.y === p.floor) p.vy = 0
  collide(p)
  p.speed = Math.hypot(p.vx, p.vz)
  const travel = Math.hypot(p.x - ox, p.z - oz)
  p.distance += travel
  if (!p.ride) {
    const length = 1.1 + 1.38 * ease(p.speed / 4) + 0.92 * ease((p.speed - 4) / 3)
    p.cycle += Math.min(travel, dt * 7) / length
    p.gait += (ease(p.speed / 2.65) - p.gait) * (1 - Math.exp(-dt * 18))
  }
  if (p.ride) Object.assign(bike, { x: p.x, z: p.z, a: p.a, y: p.y })
  if (Math.abs(p.x) > 128 || Math.abs(p.z) > 72) fall()
}
