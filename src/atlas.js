import { clamp, ease, mix } from './toys.js'
import { state } from './set.js'
import { $ } from './input.js'

const portrait = () => innerWidth / innerHeight < 0.79
const overview = () =>
  portrait()
    ? Math.max(177, (333 * innerWidth) / innerHeight)
    : Math.max(292, (203 * innerWidth) / innerHeight)
const frame = () => ({ x: 0, z: 0, zoom: 1 })

// Keep the same point on the desk under the cursor or the midpoint of two
// fingers. At full height the camera looks straight down the Y axis.
export function atlas() {
  const aim = frame(),
    current = frame()
  const fingers = new Map(),
    canvas = $('city')
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  let resized = true,
    phase = 0,
    idle = 0,
    pinch = 1,
    dragged = false,
    anchor,
    then = 0,
    vx = 0,
    vz = 0
  function move(factor, x = innerWidth / 2, y = innerHeight / 2, dx = 0, dy = 0) {
    const unit = overview() / innerWidth
    const before = unit / aim.zoom
    aim.zoom = clamp(aim.zoom * factor, 1, overview() / Math.max(18, (innerWidth / innerHeight) * 19))
    const after = unit / aim.zoom
    const right = (x - innerWidth / 2) * (before - after) - dx * before
    const down = (y - innerHeight / 2) * (before - after) - dy * before
    aim.x += portrait() ? down : right
    aim.z += portrait() ? -right : down
    limit()
  }
  function limit() {
    aim.x = clamp(aim.x, -125, 125)
    aim.z = clamp(aim.z, -71, 71)
  }
  function stop() {
    vx = vz = 0
    fingers.clear()
    canvas.classList.remove('dragging')
  }
  function reset() {
    stop()
    Object.assign(aim, frame())
  }
  function step(dt) {
    const previousPhase = phase
    // A long frame while the GPU wakes must not skip the start of the dive.
    const elapsed = Math.min(dt, 1 / 30)
    phase = clamp(phase + ((state.map ? 1 : -1) * elapsed) / (reduced.matches ? 0.21 : 0.91))
    if (!phase) return true
    if (!fingers.size) {
      vx *= Math.exp(-dt * 9)
      vz *= Math.exp(-dt * 9)
      aim.x += vx * dt
      aim.z += vz * dt
      limit()
    }
    const follow = 1 - Math.exp(-dt * (fingers.size ? 49 : 17))
    let dirty = phase !== 1 || previousPhase !== 1 || resized
    resized = false
    for (const key of ['zoom', 'x', 'z']) {
      const delta = Math.abs(aim[key] - current[key])
      dirty ||= delta > 0.00001
      current[key] = delta < 0.00001 ? aim[key] : mix(current[key], aim[key], follow)
    }
    // Keep rendering through quick taps and short pauses between gestures.
    idle = dirty || fingers.size ? 0 : idle + dt
    return idle < 1
  }
  function pair() {
    const [a, b] = fingers.values()
    if (!b) return a
    return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, d: Math.max(4, Math.hypot(a.x - b.x, a.y - b.y)) }
  }
  function point(e) {
    return { x: e.clientX, y: e.clientY, d: 1 }
  }
  addEventListener('pointerdown', (e) => {
    if (!state.map || fingers.size === 2 || !(e.target === canvas || e.target.closest('#trips'))) return
    if (!fingers.size) {
      stop()
      dragged = false
      anchor = point(e)
    } else dragged = true
    then = e.timeStamp
    fingers.set(e.pointerId, point(e))
    if (e.isTrusted) e.target.setPointerCapture(e.pointerId)
    canvas.classList.add('dragging')
  })
  addEventListener('pointermove', (e) => {
    if (!fingers.has(e.pointerId)) return
    const a = pair()
    fingers.set(e.pointerId, point(e))
    const b = pair()
    if (!dragged && Math.hypot(b.x - anchor.x, b.y - anchor.y) < 4) return
    dragged = true
    const ox = aim.x,
      oz = aim.z
    move(b.d / a.d, b.x, b.y, b.x - a.x, b.y - a.y)
    const time = clamp((e.timeStamp - then) / 1000, 0.008, 0.1)
    then = e.timeStamp
    vx = fingers.size === 1 ? clamp((aim.x - ox) / time, -106, 106) : 0
    vz = fingers.size === 1 ? clamp((aim.z - oz) / time, -85, 85) : 0
  })
  function end(e) {
    if (!fingers.delete(e.pointerId)) return
    if (e.timeStamp - then > 65 || e.type === 'pointercancel') vx = vz = 0
    if (!fingers.size) canvas.classList.remove('dragging')
  }
  addEventListener('pointerup', end)
  addEventListener('pointercancel', end)
  addEventListener('blur', stop)
  addEventListener('resize', () => {
    resized = true
    if (state.map) move(1)
  })
  $('trips').addEventListener(
    'click',
    (e) => {
      if (dragged && e.detail) e.stopPropagation()
    },
    true,
  )
  addEventListener(
    'wheel',
    (e) => {
      if (!state.map || location.hash === '#work' || e.target.closest('#directory')) return
      e.preventDefault()
      const scale = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? innerHeight : 1
      if (!e.ctrlKey && (e.shiftKey || Math.abs(e.deltaX) > Math.abs(e.deltaY) * 0.45))
        move(1, e.clientX, e.clientY, -(e.deltaX || e.deltaY) * scale, e.shiftKey ? 0 : -e.deltaY * scale)
      else
        move(
          Math.exp(-clamp(e.deltaY * scale * (e.ctrlKey ? 0.012 : 0.0025), -0.7, 0.7)),
          e.clientX,
          e.clientY,
        )
    },
    { passive: false },
  )
  for (const name of ['gesturestart', 'gesturechange', 'gestureend'])
    addEventListener(
      name,
      (e) => {
        if (!state.map || location.hash === '#work') return
        e.preventDefault()
        if (name === 'gesturechange' && fingers.size < 2 && e.scale > 0)
          move(e.scale / pinch, e.clientX, e.clientY)
        pinch = e.scale || 1
      },
      { passive: false },
    )
  $('closer').onclick = () => move(1.62)
  $('further').onclick = () => move(1 / 1.62)
  $('overview').onclick = reset
  return {
    step,
    reset,
    stop,
    move,
    get blend() {
      return ease(phase)
    },
    get span() {
      return overview() / current.zoom
    },
    get yaw() {
      return portrait() ? Math.PI / 2 : 0
    },
    get x() {
      return current.x
    },
    get z() {
      return current.z
    },
  }
}
