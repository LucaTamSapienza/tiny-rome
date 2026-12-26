import { clamp, turn } from './toys.js'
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
  player.seat = Number(player.ride)
  player.cool = 0
  player.boost = player.brake = false
  player.lean = 0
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
  }
  p.vx = p.vz = 0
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
export function drive(dt, input, ground, fall) {
  const p = player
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
  const desired = mag ? Math.atan2(x, z) : p.a
  const steer = turn(p.a, desired)
  const limit = dt * (p.ride ? 7 : 14)
  p.a += clamp(steer, -limit, limit)
  p.lean += (clamp(steer, -1, 1) * clamp(p.speed / 6) - p.lean) * dt * 7
  const model = p.vehicle === 'Peugeot 50' ? 0.61 : p.vehicle === 'Panda' ? 0.78 : 1
  const speed = mag * (p.ride ? model * (p.boost ? (p.coffee > 0 ? 40 : 20) : 11) : p.boost ? 7 : 4)
  const grip = 1 - Math.exp(-dt * (p.ride ? (p.brake ? 2.9 : mag ? 5 : 3) : 23))
  p.vx += ((p.brake ? 0 : Math.sin(p.a) * speed) - p.vx) * grip
  p.vz += ((p.brake ? 0 : Math.cos(p.a) * speed) - p.vz) * grip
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
  p.distance += Math.hypot(p.x - ox, p.z - oz)
  if (p.ride) Object.assign(bike, { x: p.x, z: p.z, a: p.a, y: p.y })
  if (Math.abs(p.x) > 128 || Math.abs(p.z) > 72) fall()
}
