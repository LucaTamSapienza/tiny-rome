import { T, box, ball, tube, group, mix, clamp } from './toys.js'
import { player as p, bike, mount, drive, solid, warp, near, home } from './ride.js'
import { controls, $ } from './input.js'
const scene = new T.Scene(),
  camera = new T.PerspectiveCamera(26, 1, 0.25, 550)
const renderer = new T.WebGLRenderer({ canvas: $('city'), antialias: true })
renderer.shadowMap.enabled = true
renderer.shadowMap.type = T.PCFShadowMap
scene.background = new T.Color('#ee8b72')
const sun = new T.DirectionalLight('#ffdcab', 3.3)
sun.castShadow = true
Object.assign(sun.shadow.camera, { left: -24, right: 24, top: 24, bottom: -24, near: 1, far: 130 })
sun.shadow.mapSize.set(1536, 1536)
sun.shadow.normalBias = 0.035
scene.add(sun, sun.target, new T.HemisphereLight('#cfadff', '#ff997e', 1.65))
function resize() {
  camera.aspect = innerWidth / innerHeight
  renderer.setPixelRatio(Math.min(1.6, devicePixelRatio))
  renderer.setSize(innerWidth, innerHeight, false)
}
resize()
addEventListener('resize', resize)
box(scene, '#cb7752', 0, -2.1, 0, 256, 4, 144)
box(scene, '#e59876', 0, -0.08, 0, 232, 0.15, 120)
box(scene, '#bb6f6b', 0, -0.04, 29, 232, 0.08, 14)
for (let x = -112; x < 112; x += 5) box(scene, '#ffe7b0', x, 0.006, 29, 2, 0.014, 0.15)
for (let x = -105; x < 116; x += 24)
  for (const z of [-25, 12, 45]) {
    box(scene, '#eab77e', x, 3, z, 12, 6, 10, true)
    solid(x, z, 12, 10)
  }
for (let i = 0; i < 34; i++) {
  let x = -75 + i * 5,
    z = 26 + Math.sin(i) * 3
  const crate = box(scene, '#d98031', x, 0.55, z, 1.1, 1.1, 1.1, true)
  solid(x, z, 1.1, 1.1, (p, b) => {
    if (!p.ride && !p.boost) return false
    b.live = crate.visible = false
    return true
  })
}
const avatar = group(scene),
  scooter = group(scene)
box(avatar, '#90afd6', 0, 0.49, 0, 0.53, 0.9, 0.42, true)
box(avatar, '#1c2550', 0, 1.22, 0, 0.69, 0.76, 0.53, true)
ball(avatar, '#ffb070', 0, 1.88, 0, 0.4, 0.45, 0.4)
ball(avatar, '#2d1927', 0, 2.1, -0.07, 0.46, 0.34, 0.44)
for (const s of [-1, 1]) {
  ball(avatar, '#33192b', s * 0.14, 1.88, 0.37, 0.04, 0.07, 0.04)
  tube(scooter, '#29212e', 0, 0.37, s * 0.93, 0.37, 0.23, 1, 18).rotation.z = Math.PI / 2
}
box(scooter, '#bbc1d0', 0, 0.66, 0, 0.65, 0.36, 2, true)
box(scooter, '#dde3ed', 0, 1, 0.84, 0.76, 0.96, 0.35, true)
box(scooter, '#222436', 0, 0.98, -0.53, 0.61, 0.27, 1.1, true)
const read = controls((code) => {
  if (code === 'KeyE') mount()
  if (code === 'KeyR') warp(...home)
})
let previous = performance.now(),
  lag = 0,
  width = 18
function frame(now) {
  requestAnimationFrame(frame)
  const dt = Math.min(0.08, (now - previous) / 1000)
  previous = now
  if (location.hash === '#work') return
  const input = read()
  for (lag += dt; lag >= 1 / 120; lag -= 1 / 120) drive(1 / 120, input)
  $('toast').hidden = true
  $('use').hidden = !p.ride && near(p, bike.x, bike.z) > 3.3
  $('use').textContent = p.ride ? 'E · Get off' : 'E · Ride'
  $('guide').textContent =
    'WASD / arrows · Move　Shift · ' + (p.ride ? 'Boost　Space · Brake' : 'Sprint　Space · Jump')
  $('jump').textContent = p.ride ? 'Brake' : 'Jump'
  scooter.position.set(bike.x, 0, bike.z)
  scooter.rotation.set(0, bike.a, p.ride ? -p.lean * 0.42 : 0, 'YXZ')
  avatar.position.set(p.x, p.y + 0.22 * p.seat, p.z)
  avatar.rotation.y = p.a
  width = mix(width, 18 + p.seat * 9 + p.speed * 0.78, 1 - Math.exp(-dt * 5))
  const focus = new T.Vector3(p.x + p.vx * 0.6, 0.8, p.z + p.vz * 0.6)
  const dist = width / (2 * 0.231 * Math.min(1.7, Math.max(1, camera.aspect)))
  camera.position.set(0.5, 0.7071, 0.5).multiplyScalar(dist).add(focus)
  camera.lookAt(focus)
  camera.updateProjectionMatrix()
  sun.position.copy(focus).add(new T.Vector3(-36, 46, 15))
  sun.target.position.copy(focus)
  renderer.render(scene, camera)
}
requestAnimationFrame(frame)
