import { T, box, ball, tube, group, clamp, pi, mix } from './toys.js'
import {
  scene,
  town,
  glow,
  sign,
  place,
  action,
  bake,
  state,
  ticks,
  say,
  hideBehind,
  terrain,
  canvasMap,
} from './set.js'
import { player as p, bike, near } from './ride.js'
import { earn } from './parts.js'
import { note } from './sound.js'
import { shatter } from './break.js'
const charcoal = '#292338',
  cream = '#ffeccc',
  cyan = '#79e0b7'
export function keyboard() {
  place('Keyboard', -12, -45, 7)
  const board = group(town, 0, 0, -53)
  box(board, '#c7a6a4', 0, 0.472, 0, 70, 0.93, 21, true)
  box(board, charcoal, 0, 0.977, 0, 69.6, 0.64, 20.54, true)
  const monitor = group(scene, 0, 0, -70)
  box(monitor, '#493748', 0, 1.195, 0, 37, 2.788, 12, true)
  box(monitor, charcoal, 0, 16, 0, 8, 32, 5, true)
  box(monitor, '#211d31', 0, 40, 0, 112, 62, 4, true)
  const map = canvasMap(1024, 512, () => {})
  const screen = box(monitor, new T.MeshBasicMaterial({ map }), 0, 40, 2.019, 107.8, 56.59, 0.48)
  const c = map.image.getContext('2d')
  function repaint(text) {
    c.fillStyle = '#372238'
    c.fillRect(0, 0, 1024, 512)
    c.textAlign = 'center'
    c.font = '900 48px system-ui'
    c.fillStyle = cyan
    c.fillText(state.ending ? 'IT WORKED.' : 'TINY ROME', 512, 131)
    c.font = '900 105px system-ui'
    c.fillStyle = cream
    c.fillText(text || '_', 512, 293, 968)
    c.font = '600 35px system-ui'
    c.fillStyle = '#ffb951'
    c.fillText(
      state.ending ? 'AI Engineer    ·    luca.tam04@gmail.com' : 'Luca Tam    /    AI Engineer',
      512,
      411,
    )
    map.needsUpdate = true
  }
  repaint('')
  state.screen = repaint
  hideBehind(monitor, 0, -70, 112, 3, 72)
  const keys = []
  function key(x, z, name, w = 3.1, color = '#6e5d78') {
    const q = group(scene, x, 1.846, z)
    box(q, color, 0, 0, 0, w, 1.12, 3.126, true)
    sign(q, name, 0, 0.577, 0, w * 0.919, 2.83, color, cream, 0, true)
    keys.push({ q, x, z, w, name })
  }
  const rows = ['1234567890', 'QWERTYUIOP', 'ASDFGHJKL', 'ZXCVBNM']
  rows.forEach((s, j) =>
    [...s].forEach((letter, i) => key(-19 + i * 3.48 + j * 0.84, -60 + j * 3.76, letter)),
  )
  for (let i = 0; i < 4; i++) {
    key(-29, -60 + i * 3.76, ['ESC', 'TAB', 'CAPS', 'SHIFT'][i], 8.17, i === 0 ? '#d34441' : '#463856')
    key(19, -60 + i * 3.76, ['DEL', 'HOME', 'ENTER', '?'][i], 6.1, '#463856')
    for (let j = 0; j < 3; j++) key(24.8 + j * 3.42, -60 + i * 3.76, ['789', '456', '123', '0.+'][i][j])
  }
  for (let i = 0; i < 6; i++) key(-8.7 + i * 3.48, -45, 'GLANCE'[i], 3.1, '#148679')
  key(-26, -45, 'LULÙ', 13, '#b34147')
  key(25, -45, 'OK', 13, '#e0822b')
  terrain.push((x, z) => {
    const rim = Math.min(35 - Math.abs(x), 10.5 - Math.abs(z + 53))
    if (rim <= -2.4) return 0
    return Math.min(2.42, (rim + 2.4) * 0.706)
  })
  let previous,
    typed = ''
  ticks.push((t, dt) => {
    const nearby = Math.abs(p.x) < 36 && Math.abs(p.z + 53) < 12
    if (!nearby && !previous) return
    const down = keys.find((k) => Math.abs(k.x - p.x) < k.w / 2 && Math.abs(k.z - p.z) < 1.618)
    for (const k of keys)
      k.q.position.y = mix(k.q.position.y, k === down ? 1.435 : 1.846, 1 - Math.exp(-dt * 26))
    if (down && down !== previous) {
      const name = down.name
      note(105 + down.x, 0.169, 0.38, 'triangle', 64)
      typed = name === 'DEL' ? typed.slice(0, -1) : name === 'ESC' ? '' : (typed + name).slice(-16)
      repaint(typed)
      if (typed.endsWith('GLANCE')) earn(7)
      if (typed.endsWith('OK')) shatter(p.x, 4, p.z, '#7bffb4', 28)
      if (typed.endsWith('LULÙ') || typed.endsWith('LULU')) {
        state.meow?.()
        say('You rang?', 1.35)
      }
    }
    if (nearby)
      state.hint =
        (typed || '▏') +
        '  ·  ' +
        (state.parts.has(7) ? 'Try OK or LULÙ' : 'Cross GLANCE on the green keys →')
    previous = down
  })
}
