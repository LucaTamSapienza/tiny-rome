import { state, places, say, hooks, camera } from './set.js'
import { T, clamp } from './toys.js'
import { player as p, bike, warp } from './ride.js'
import { note } from './sound.js'
import { $ } from './input.js'
import { atlas } from './atlas.js'

export function navigation() {
  places.sort((a, b) => (a.part ?? 99) - (b.part ?? 99))
  const grid = $('trips'),
    drawer = $('directory'),
    chart = atlas(),
    pin = new T.Vector3()
  state.atlas = chart
  let selected = 0,
    trip,
    layout
  function directory(open) {
    drawer.hidden = !open
    $('places').setAttribute('aria-expanded', String(open))
  }
  $('places').onclick = () => directory(drawer.hidden)
  // The pin labels stay mounted between trips. Reuse their layout during the flight.
  for (const [i, d] of places.entries()) {
    const button = document.createElement('button')
    button.className = d.part == null ? 'extra' : ''
    const mark = document.createElement('i'),
      label = document.createElement('span')
    mark.textContent = d.part == null ? d.name.slice(0, 1) : d.part + 1
    label.textContent = d.name
    button.append(mark, label)
    const entry = button.cloneNode(true)
    entry.onclick = button.onclick = () => travel(i)
    button.onpointerenter = (e) => {
      if (e.pointerType === 'mouse') highlight(i)
    }
    button.onfocus = () => highlight(i)
    grid.append(button)
    drawer.append(entry)
  }
  function show(open) {
    state.map = open
    layout = ''
    state.clearInput()
    chart.stop()
    $('atlas').classList.remove('ready')
    directory(false)
    $('atlas').inert = !open
    document.body.classList.toggle('map', open)
    $('map').setAttribute('aria-expanded', String(open))
    $('map').setAttribute('aria-label', open ? 'Close map' : 'Map')
    $('map').querySelector('span').textContent = open ? 'Back' : 'Map'
    if (!open) {
      trip = undefined
      return
    }
    if (!chart.blend) chart.reset()
    selected = places.reduce(
      (closest, d, i) =>
        Math.hypot(d.x - p.x, d.z - p.z) < Math.hypot(places[closest].x - p.x, places[closest].z - p.z)
          ? i
          : closest,
      0,
    )
    for (const [i, d] of places.entries()) {
      if (!state.parts.has(d.part)) continue
      for (const row of [grid, drawer]) {
        const b = row.children[i]
        b.classList.add('found')
        b.firstChild.textContent = '✓'
      }
    }
    highlight(selected)
  }
  function highlight(i) {
    selected = i
    for (const [j, b] of [...grid.children].entries()) b.classList.toggle('selected', j === i)
    $('selected').textContent = places[i].name
  }
  $('go').onclick = () => travel(selected)
  function travel(i) {
    if (!places[i]) return
    if (chart.blend < 1) {
      trip = i
      return
    }
    const d = places[i]
    if (d.name === 'Lulù') {
      // Stand beside the paw, just clear of the large graphics card.
      const { x, z } = state.feline
      if (x < -90) warp(x + 18, z + 19)
      else warp(x + (x > 0 ? -10 : 10), z + 23)
    } else warp(d.x, d.z)
    if (!p.ride && d.parking) Object.assign(bike, d.parking)
    if (!p.ride && d.part === 3) Object.assign(bike, { x: 94.66, z: 10.46, a: 2.28 })
    if (!p.ride && d.part === 2) Object.assign(bike, { x: -59.55, z: -17.11, a: 2.17 })
    if (!p.ride && d.part === 5) Object.assign(bike, { x: 58, z: -1, a: 1.71 })
    state.destination = d.name
    show(false)
    state.visit = (state.visit || 0) + 1
    say(d.name, 1.8)
    note(602, 0.29, 0.12, 'triangle', 1100)
  }
  hooks.unshift((code) => {
    if (state.ending) return false
    if (code === 'Escape' && !drawer.hidden) {
      directory(false)
      return true
    }
    if (code === 'KeyM' || (state.map && code === 'Escape')) {
      show(!state.map)
      return true
    }
    if (!state.map) return false
    if (code === 'Enter' && document.activeElement?.closest('#atlas')) return true
    if (code === 'Equal' || code === 'NumpadAdd') chart.move(1.6)
    if (code === 'Minus' || code === 'NumpadSubtract') chart.move(1 / 1.6)
    if (code === 'Digit0') chart.reset()
    if (['KeyE', 'Enter', 'Space'].includes(code)) travel(selected)
    if (/^Digit[1-9]$/.test(code)) travel(Number(code.at(-1)) - 1)
    if (['ArrowRight', 'ArrowDown', 'KeyS', 'KeyD'].includes(code))
      highlight((selected + 1) % places.length)
    if (['ArrowLeft', 'ArrowUp', 'KeyA', 'KeyW'].includes(code))
      highlight((selected + places.length - 1) % places.length)
    return true
  })
  function project(el, x, z) {
    pin.set(x, 0, z).project(camera)
    const left = ((pin.x + 1) * innerWidth) / 2,
      top = ((1 - pin.y) * innerHeight) / 2
    el.style.transform = 'translate3d(' + left + 'px,' + top + 'px,0)'
    return { left, top }
  }
  return () => {
    if (!state.map) return
    if (trip != null && chart.blend === 1) {
      travel(trip)
      return
    }
    if (chart.blend < 0.92) return
    $('atlas').classList.add('ready')
    const key = [chart.blend, chart.x, chart.z, chart.span, innerWidth, innerHeight]
      .map((n) => n.toFixed(5))
      .join()
    if (key === layout) return
    layout = key
    project($('here'), p.x, p.z)
    const used = []
    const widths = Array.from(grid.children, (b) => b.offsetWidth)
    for (const [i, d] of places.entries()) {
      const b = grid.children[i]
      const target = d.name === 'Lulù' ? state.feline : d
      const { left, top } = project(b, target.x, target.z)
      const w = widths[i]
      let x = 0,
        y = -26
      if (left > -40 && left < innerWidth + 40 && top > -40 && top < innerHeight + 40) {
        // Try both sides of the pin before extending its leader. The desk
        // changes orientation in portrait, so resolve collisions in pixels.
        let best = Infinity
        const safeTop = innerHeight < 480 ? 67 : innerWidth < 600 ? 103 : 87
        for (let n = 0; n < 13; n++) {
          for (const dx of [0, -38, 38, -68, 68, -104, 104]) {
            const cx = clamp(left + dx, w / 2 + 6, innerWidth - w / 2 - 6)
            const cy = top + (n % 2 ? 1 : -1) * (26 + Math.floor(n / 2) * 22)
            const cost = (cx - left) ** 2 + (cy - top) ** 2 + (n % 2 ? 140 : 0)
            if (cost >= best || cy < safeTop || cy > innerHeight - 78) continue
            if (cx + w / 2 > innerWidth - 62 && cy > innerHeight - 239) continue
            if (used.some((q) => Math.abs(q.x - cx) < (w + q.w) / 2 + 4 && Math.abs(q.y - cy) < 39))
              continue
            best = cost
            x = cx - left
            y = cy - top
          }
        }
        used.push({ x: left + x, y: top + y, w })
      }
      b.style.setProperty('--bearing', Math.atan2(x, -y) + 'rad')
      b.style.setProperty('--thread', Math.hypot(x, y) - 14 + 'px')
      b.style.setProperty('--shift', x + 'px')
      b.style.setProperty('--lift', y + 'px')
    }
  }
}
