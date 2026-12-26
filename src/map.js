import { state, places, say, hooks } from './set.js'
import { player as p, bike, warp } from './ride.js'
import { note } from './sound.js'
import { $ } from './input.js'
export function navigation() {
  places.sort((a, b) => (a.part ?? 99) - (b.part ?? 99))
  const grid = $('trips')
  let selected = 0
  function paint() {
    grid.hidden = !state.map
    document.body.classList.toggle('map', state.map)
    $('map').setAttribute('aria-expanded', String(state.map))
    $('map').querySelector('span').textContent = state.map ? 'Back' : 'Map'
    if (!state.map) return
    selected = places.reduce(
      (closest, d, i) =>
        Math.hypot(d.x - p.x, d.z - p.z) < Math.hypot(places[closest].x - p.x, places[closest].z - p.z)
          ? i
          : closest,
      0,
    )
    grid.replaceChildren()
    for (const [i, d] of places.entries()) {
      const b = document.createElement('button')
      const done = state.parts.has(d.part)
      b.className = done ? 'found' : ''
      const mark = document.createElement('i')
      mark.textContent = done ? '✓' : d.part == null ? '•' : d.part + 1
      b.append(mark, d.name + (d.part === 4 ? ' · CPU' : d.part === 5 ? ' · GPU' : ''))
      b.onclick = () => travel(i)
      grid.append(b)
    }
    highlight()
  }
  function highlight() {
    for (const [i, b] of [...grid.children].entries()) b.classList.toggle('selected', i === selected)
  }
  function travel(i) {
    const d = places[i]
    if (!d) return
    if (d.name === 'Lulù') warp(state.feline.x + (state.feline.x > 0 ? -10 : 10), state.feline.z + 23)
    else warp(d.x, d.z)
    if (!p.ride && d.part === 3) Object.assign(bike, { x: 94.66, z: 10.46, a: 2.28 })
    if (!p.ride && d.part === 2) Object.assign(bike, { x: -59.55, z: -17.11, a: 2.17 })
    if (!p.ride && d.part === 5) Object.assign(bike, { x: 58, z: -1, a: 1.71 })
    state.map = false
    state.destination = d.name
    paint()
    state.visit = (state.visit || 0) + 1
    say(d.name, 1.3)
    note(602, 0.29, 0.12, 'triangle', 1100)
  }
  hooks.push((code) => {
    if (code === 'KeyM' || (state.map && code === 'Escape')) {
      state.map = !state.map
      paint()
      return true
    }
    if (!state.map) return false
    if (['KeyE', 'Enter', 'Space'].includes(code)) travel(selected)
    if (/^Digit[1-9]$/.test(code)) travel(Number(code.at(-1)) - 1)
    if (['ArrowRight', 'ArrowDown', 'KeyS', 'KeyD'].includes(code))
      selected = (selected + 1) % places.length
    if (['ArrowLeft', 'ArrowUp', 'KeyA', 'KeyW'].includes(code))
      selected = (selected + places.length - 1) % places.length
    highlight()
    return true
  })
}
