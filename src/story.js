import { T, box, ball, tube, group, span, clamp, mix, ease, pi, random } from './toys.js'
import {
  scene,
  town,
  glow,
  sign,
  place,
  places,
  action,
  bake,
  state,
  ticks,
  say,
  hideBehind,
  hooks,
} from './set.js'
import { player as p, bike, mount, warp, near } from './ride.js'
import { part } from './parts.js'
import { note, smash } from './sound.js'
import { $ } from './input.js'
const messages = ['I built my first PC at twelve.', 'Meet Lulù.', 'Eight pieces. She’s keeping the box.']
function computer() {
  const root = group(scene, -59, 0, -49)
  box(root, '#322b40', 0, 36, 0, 29, 72, 29, true)
  box(root, '#d7c2ae', 0, 36, 14.4, 28, 69, 2, true)
  box(root, '#493843', 0, 36, 15, 24, 64, 2, true)
  for (const y of [17, 42]) {
    tube(root, '#ffb451', 0, y, 16, 10.8, 1, 1, 24).rotation.x = pi / 2
    tube(root, '#272336', 0, y, 17, 9.52, 1, 1, 24).rotation.x = pi / 2
    for (let j = 0; j < 8; j++) {
      const m = group(root, 0, y, 17.41)
      m.rotation.z = (j * pi) / 4
      box(m, '#615271', 4.47, 0, 0, 7.27, 2.77, 0.57, true).rotation.z = 0.39
    }
  }
  box(root, '#32283f', 0, 61, 17, 19, 4, 1, true)
  ball(root, '!#87ffce', 8, 61, 17.49, 1.12)
  for (let i = 0; i < 9; i++) box(root, '#60516a', 14.52, 14 + i * 4.3, 0.51, 0.57, 1.86, 21)
  bake(root)
  return root
}
export function story(cat) {
  const pc = computer(),
    bits = []
  const origin = new T.Vector3(-56, 24, -29)
  for (let i = 0; i < 8; i++) {
    const destination = places.find((k) => k.part === i)
    const model = part(scene, i)
    model.rotation.y = 0.54
    bits.push({ model, at: new T.Vector3(destination.x, 3, destination.z), i })
  }
  let finished = false,
    won = 0,
    last = -1,
    ready = false
  const caption = $('caption')
  function resume() {
    state.ending = 0
    state.swat = 0
    state.reach = 0
    pc.position.x = e && cat.track.x > 0 ? 60 : -59
    origin.x = pc.position.x
    pc.visible = false
    document.body.classList.remove('finished')
  }
  $('back').onclick = resume
  $('skip').onclick = () => {
    state.intro = 1
  }
  hooks.unshift((code) => {
    if (!state.ending) return false
    if (code === 'Escape' || code === 'KeyE' || code === 'Enter') resume()
    return true
  })
  ticks.push((t, dt) => {
    const opening = state.intro < 1
    if (state.parts.size === 8 && !finished) {
      won = won || t
      if (t - won > 3) {
        cat.settle()
        finished = true
        state.ending = 0.001
      }
    }
    if (state.ending) state.ending += dt
    const e = state.ending,
      first = state.intro * 5.8
    const fraction = opening ? ease((first - 1.6) / 1.44) : e ? 1 - ease((e - 1.1) / 2.288) : 1
    const partCount = state.parts.size
    const evening = [0, 0.18, 0.44, 0.74, 0.96, 1, 0.76, 0.35, 0][partCount]
    state.night = mix(state.night, evening, 1 - Math.exp(-dt * 1.07))
    const msg = first < 1.17 ? 0 : first < 2.11 ? 1 : 2
    if (msg !== last && opening) {
      last = msg
      caption.textContent = messages[msg]
      if (msg === 2) smash('wall', 1)
    }
    state.swat = opening
      ? Math.sin(clamp((first - 0.865) / 1.21) * pi) * 13
      : e > 4
        ? 8 * ease((e - 4) / 2)
        : 0
    state.reach = state.swat * 0.96
    pc.position.x = e && cat.track.x > 0 ? 60 : -59
    origin.x = pc.position.x
    pc.visible = (opening && first < 2.5) || e > 2.65
    const tip = opening ? ease((first - 1.277) / 1.008) : 1 - ease((e - 2.72) / 1.1)
    pc.rotation.z = -tip * 1.474
    pc.scale.setScalar(1 - 0.98 * ease((tip - 0.65) / 0.35))
    for (const { model, at, i } of bits) {
      model.visible = (opening && first > 1.693 && first < 4.2) || (e > 1 && e < 3.42)
      if (!model.visible) continue
      const f = clamp(fraction * (1.14 - i * 0.018))
      model.position.copy(origin).lerp(at, f)
      model.position.y += Math.sin(pi * f) * (32 + i * 4.5)
      model.rotation.set(f * pi * 2, 0.24 + f * 5.9, f * pi * i)
      model.scale.setScalar(
        (i === 5 ? 18 : i === 7 ? 8.3 : i === 4 ? 4 : 8) * (opening ? 1 - ease((first - 3.13) / 1.07) : 1),
      )
    }
    if (opening) return
    if (!ready) {
      ready = true
      document.body.classList.remove('opening')
      say('Lulù knocked my PC apart. Ride through a crate.', 4)
    }
    if (e > 3.64 && !document.body.classList.contains('finished')) {
      state.screen('Luca Tam')
      $('score').textContent =
        'You broke ' + state.damage + ' ' + (state.damage === 1 ? 'thing' : 'things') + '. Lulù broke one.'
      document.body.classList.add('finished')
      note(923, 0.74, 0.32)
      note(1384, 0.89, 0.26, 'sine', 1355, 0.246)
    }
    if (p.coffee > 0) state.hint = 'Espresso  ' + Math.ceil(p.coffee) + ' s'
    if (!state.hint && !partCount && near(p, -80, 26) < 14)
      state.hint = p.ride ? 'Break a crate on two wheels' : 'Get on the silver scooter'
    else if (!state.hint && partCount > 0 && partCount < 8 && near(p, -80, 26) < 22)
      state.hint = 'Map  ·  Choose where to look next'
  })
}
