import { T, pi, mat, group, shape, clamp, ease, turn } from './toys.js'
import { state, action, shade, hooks, closest, setText } from './set.js'
import { player as p, near } from './ride.js'
import { note } from './sound.js'
import { $ } from './input.js'
import { profile } from './team.js'
import { colleague } from './faces.js'
import { equip } from './props.js'

const gem = new T.OctahedronGeometry(0.188)
const gold = '!#ffca4b',
  idleGem = mat(gold),
  activeGem = mat('!#5cffc5')

// One card follows the active interaction, even when two seats are in range.
export function introductions() {
  const panel = $('badge'),
    link = $('network')
  let showing
  hooks.push((code) => {
    if (code !== 'KeyL' || !showing || link.hidden || state.map || state.ending) return false
    if (closest()?.guest === showing) link.click()
    return true
  })
  link.onclick = (event) => {
    if (!showing || closest()?.guest !== showing || state.map || state.ending) event.preventDefault()
  }
  return (target) => {
    const guest = !state.map && !state.ending && state.intro === 1 ? target?.guest : null
    state.conversation = guest?.model.root.position
    if (showing !== guest) {
      showing = guest
      link.hidden = true
      link.removeAttribute('href')
      if (guest) {
        const { name, role, linkedin, accent } = guest.person
        setText('guestName', name || role)
        setText('guestRole', name ? role : '')
        panel.style.setProperty('--accent', accent)
        if (linkedin) {
          link.href = 'https://www.linkedin.com/in/' + linkedin + '/'
          link.setAttribute('aria-label', 'Open ' + name + ' on LinkedIn in a new tab')
          link.hidden = false
        }
      }
    }
    panel.hidden = !guest || state.time < state.cutUntil
    if (!guest) return
    setText('guestLine', guest.spoken > state.time ? guest.person.line : '')
    if (!link.hidden) setText('networkKey', navigator.getGamepads?.()[0] ? 'RS' : 'L')
  }
}

export function colleagues(parent, stage, active, onGreet = () => {}) {
  const greeted = new Set()
  const guests = {}
  for (const [i, [job, x, z, chair]] of stage.entries()) {
    const person = profile(job),
      model = colleague(parent, person)
    const gear = equip(person.name ? job : null, model)
    const marker = group(parent)
    shape(marker, gem, gold, 0, 0, 0, 0.93, 1.3, 0.93)
    const shadeSpot = shade(parent, x, z, 1.74, 1.74, 0.13)
    const guest = (guests[job] = { model, person, gear, spoken: -10 })
    const at = action(
      x,
      z,
      job === 'call' ? 3.22 : 2.6,
      () => (greeted.has(job) ? 'Chat' : job === 'call' ? 'Knock' : 'Say hi'),
      () => {
        state.cutUntil = 0
        guest.spoken = state.time + 4.4
        if (job === 'call') {
          for (const d of [0, 0.142]) note(128, 0.13, 0.31, 'triangle', 64, d)
        }
        note(318 + i * 47, 0.166, 0.16, 'triangle', 492 + i * 47, job === 'call' ? 0.38 : 0)
        greeted.add(job)
        onGreet(greeted.size, stage.length, job)
      },
      active,
    )
    at.guest = guest
    guest.action = at
    let shift = 0,
      phase = i,
      greet = 0,
      clock = i
    guest.update = (t, dt) => {
      const { root, head } = model
      const here = at === state.interaction
      const d = near(p, at.x, at.z)
      const close = active() ? ease((3.45 - d) / 1.2) : 0
      const damping = 1 - Math.exp(-dt * 10)
      greet += ((here ? 1 : close * 0.49) - greet) * damping
      let speed = 0,
        heading = job === 'film' ? -2.206 : 0.54 + 0.29 * Math.sin(t * 0.88 + i)
      if (job === 'call') {
        clock += dt * (1 - close)
        at.x = x + 1.67 * Math.sin(clock * 1.04)
        // The visitor knocks on the glass, within arm's reach of the pane.
        at.z = p.z > -14 ? -14.04 : z
        speed = 1.74 * Math.cos(clock * 1.04) * (1 - close)
        heading = 1.46 * Math.tanh(speed * 2.7)
        phase += (dt * Math.abs(speed)) / 1.91
      }
      // Make space across the screen, independent of the direction of approach.
      const lateral = (at.x - p.x - at.z + p.z) * Math.SQRT1_2
      const sign = Math.abs(lateral) < 0.39 && shift ? Math.sign(shift) : lateral < 0 ? -1 : 1
      const offset = sign * clamp(1.63 - Math.abs(lateral), 0, 1.63) * close
      shift += (offset - shift) * damping
      const pos = root.position
      pos.set(at.x + shift * 0.707, 0.112, z - shift * 0.707)
      if (job === 'call') pos.z = clamp(pos.z, -15.58, -14.63)
      if (chair) {
        pos.x = x + shift * 0.913
        pos.z = z - 0.494 + 0.798 * close - Math.min(shift, 0) * 0.419
        heading = pi - 0.398
      }
      const toward = pi / 4 + clamp(turn(pi / 4, Math.atan2(p.x - pos.x, p.z - pos.z)), -0.48, 0.48)
      const face = heading + turn(heading, toward) * greet
      root.rotation.y += turn(root.rotation.y, face) * damping
      if (chair) {
        chair.position.set(pos.x, 0, pos.z)
        chair.rotation.y = root.rotation.y - pi
      }
      model.pose(
        t + i,
        0,
        Math.abs(speed) * 0.434,
        0,
        chair ? 1 - greet : 0,
        phase,
        !!chair,
        Math.abs(speed),
      )
      head.rotation.x -= 0.192 * greet
      head.rotation.z = 0.07 * Math.sin(t * 2.7 + i)
      gear.pose(t + i, greet)
      if (guest.spoken > t) {
        const beat = 4.4 - guest.spoken + t
        head.rotation.x -= 0.187 * Math.sin(13 * beat) * Math.exp(-beat * 2)
        model.mouth.scale.y = 1 + 0.36 * Math.sin(19 * beat) * ease(2.4 - beat)
      }
      shadeSpot.position.set(pos.x, 0.13, pos.z)
      marker.visible = !greeted.has(job) && (here || !state.conversation)
      marker.position.set(pos.x, (chair ? 3.12 : 3.32) + 0.085 * Math.sin(3 * t + i), pos.z)
      marker.rotation.y = t * 1.82
      marker.scale.setScalar(here ? 1.17 + Math.sin(7 * t) * 0.073 : 0.83)
      marker.children[0].material = here ? activeGem : idleGem
    }
  }
  const actors = Object.values(guests)
  return {
    guests,
    total: stage.length,
    greeted,
    update(t, dt) {
      for (const guest of actors) guest.update(t, dt)
    },
  }
}
