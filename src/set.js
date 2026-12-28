import { T, group, put, mat, pi } from './toys.js'
import { player as p, near } from './ride.js'
import { $ } from './input.js'
export const scene = new T.Scene(),
  town = group(scene),
  camera = new T.PerspectiveCamera(26, 1, 0.25, 1100)
export const state = {
  time: 0,
  damage: 0,
  bill: 0,
  parts: new Set(),
  map: false,
  intro: 1,
  night: 0,
  ending: 0,
}
export const ticks = [],
  actions = [],
  hooks = [],
  places = [],
  terrain = []
export function ground(x, z) {
  let y = 0
  for (const f of terrain) y = Math.max(y, f(x, z))
  return y
}
export function place(name, x, z, part, parking) {
  places.push({ name, x, z, part, parking })
}
export function action(x, z, r, label, run, test = () => true) {
  const entry = { x, z, r, label, run, test }
  actions.push(entry)
  return entry
}
export function closest() {
  if (state.ball?.held) return state.ball.action
  if (state.ball?.watching) return
  let d = Infinity,
    winner
  for (const a of actions) {
    const distance = near(p, a.x, a.z)
    if (distance < a.r && distance < d && a.test()) {
      winner = a
      d = distance
    }
  }
  return winner
}
let until = 0,
  bill = -1,
  parts = -1
export function say(text, seconds = 3) {
  if ($('toast').textContent === text && until > state.time) return
  $('toast').textContent = text
  until = state.time + seconds
}
export function setText(id, value) {
  const el = $(id)
  if (el.textContent !== value) el.textContent = value
}
export function hud() {
  $('toast').hidden = state.time > until || state.map
  if (state.bill !== bill) {
    bill = state.bill
    setText('bill', '€' + bill.toLocaleString('en-IE'))
    if (bill && !matchMedia('(prefers-reduced-motion:reduce)').matches)
      $('bill').animate([{ transform: 'scale(1.14)', color: '#ffca4b' }, { transform: 'scale(1)' }], {
        duration: 224,
      })
  }
  if (state.parts.size !== parts) {
    parts = state.parts.size
    setText('parts', parts + ' / 8')
    for (const [i, lamp] of [...$('meter').children].entries())
      lamp.classList.toggle('collected', i < parts)
  }
}
// Flatten immutable scenery into spatially bounded draws. Keep signs and lights independent.
export function bake(root, cell = 28) {
  const batches = new Map(),
    skip = []
  root.updateWorldMatrix(true, true)
  const inverse = root.matrixWorld.clone().invert()
  root.traverseVisible((m) => {
    if (!m.isMesh || m.isInstancedMesh || m.material.map || m.material.transparent || m.userData.live)
      return
    const { geometry: g, material: c } = m,
      local = inverse.clone().multiply(m.matrixWorld),
      e = local.elements
    const id = [Math.floor(e[12] / cell), Math.floor(e[14] / cell), g.uuid, c.type, m.castShadow].join()
    if (!batches.has(id)) batches.set(id, [])
    batches.get(id).push({ m, local })
  })
  for (const batch of batches.values()) {
    const m = batch[0].m
    const draw = new T.InstancedMesh(
      m.geometry,
      mat(m.material.isMeshBasicMaterial ? '!#ffffff' : '#ffffff'),
      batch.length,
    )
    draw.castShadow = m.castShadow
    draw.receiveShadow = true
    batch.forEach(({ m, local }, i) => {
      draw.setMatrixAt(i, local)
      draw.setColorAt(i, m.material.color)
      m.removeFromParent()
    })
    draw.computeBoundingSphere()
    root.add(draw)
  }
  root.traverse((n) => {
    if (n !== root && n.isGroup) skip.push(n)
  })
  for (const n of skip.reverse()) if (!n.children.length) n.removeFromParent()
}
export function canvasMap(w, h, draw) {
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  draw(canvas.getContext('2d'), w, h)
  const map = new T.CanvasTexture(canvas)
  map.colorSpace = T.SRGBColorSpace
  return map
}
const labels = new Map()
export function sign(
  parent,
  text,
  x,
  y,
  z,
  w,
  h,
  bg = '#682c42',
  fg = '#fff3c9',
  angle = 0,
  floor = false,
) {
  const key = [text, bg, fg, w / h].join()
  if (!labels.has(key)) {
    const size = text.length === 1 ? 128 : text.length < 6 ? 256 : 512
    const map = canvasMap(size, Math.max(48, Math.round((size * h) / w)), (c, w, h) => {
      c.fillStyle = bg
      c.fillRect(0, 0, w, h)
      c.fillStyle = fg
      c.textAlign = 'center'
      c.textBaseline = 'middle'
      c.font = '900 ' + Math.round(h * 0.7) + 'px system-ui'
      c.fillText(text, w / 2, h * 0.46, w * 0.92)
    })
    labels.set(key, new T.MeshBasicMaterial({ map, side: T.DoubleSide, transparent: true }))
  }
  const m = put(parent, new T.Mesh(new T.PlaneGeometry(w, h), labels.get(key)), x, y, z)
  m.rotation.set(floor ? -pi / 2 : 0, angle, 0, 'YXZ')
  return m
}
const haze = canvasMap(64, 64, (c) => {
  const g = c.createRadialGradient(32, 32, 1, 32, 32, 32)
  g.addColorStop(0, '#fff')
  g.addColorStop(0.24, '#ffffff70')
  g.addColorStop(1, '#ffffff00')
  c.fillStyle = g
  c.fillRect(0, 0, 64, 64)
})
const effects = new Map()
export function glow(parent, x, y, z, size, color = '#ff9f35', alpha = 0.6, flat = false) {
  const id = [color, alpha, flat].join()
  if (!effects.has(id)) {
    const C = flat ? T.MeshBasicMaterial : T.SpriteMaterial
    effects.set(
      id,
      new C({
        map: haze,
        color,
        transparent: true,
        opacity: alpha,
        depthWrite: false,
        blending: flat ? T.NormalBlending : T.AdditiveBlending,
      }),
    )
  }
  const m = put(
    parent,
    flat ? new T.Mesh(new T.PlaneGeometry(), effects.get(id)) : new T.Sprite(effects.get(id)),
    x,
    y,
    z,
  )
  if (flat) m.rotation.x = -pi / 2
  m.scale.set(size, size, 1)
  return m
}
export function shade(parent, x, z, w, d = w, y = 0.033) {
  const m = glow(parent, x, y, z, w, '#4e153f', 0.65, true)
  m.scale.y = d
  return m
}
