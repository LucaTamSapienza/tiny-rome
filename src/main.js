import { streets } from './streets.js'
import { trails, dust } from './trails.js'
import { story } from './story.js'
import { trips } from './trips.js'
import { desk } from './desk.js'
import { keyboard } from './keys.js'
import { arena } from './arena.js'
import { workshop } from './workshop.js'
import { campus } from './campus.js'
import { introductions } from './meet.js'
import { office } from './office.js'
import { navigation } from './map.js'
import { T, clamp } from './toys.js'
import {
  scene,
  town,
  bake,
  state,
  ticks,
  hooks,
  ground,
  closest,
  hud,
  setText,
  say,
  shade,
  camera,
  place,
} from './set.js'
import { player as p, bike, mount, presentation, drive, warp, near, home } from './ride.js'
import { controls, $ } from './input.js'
import { heroes } from './people.js'
import { view } from './view.js'
import { district } from './rome.js'
import { mess, debris } from './break.js'
import { lulu } from './lulu.js'
import { honk, audio, mute, sound, prepareAudio } from './sound.js'

prepareAudio()
const draw = view(),
  animate = heroes(scene),
  cat = lulu()
district()
mess()
office()
campus()
workshop()
arena()
keyboard()
desk()
trips()
trails()
streets()
dust()
state.meow = cat.horn
state.feline = cat.track
bake(town)
place('Lulù', -86, -27)
story(cat)
const shoes = shade(scene, 0, 0, 1.79),
  tires = shade(scene, 0, 0, 1.95, 3.8)
function action(code, e) {
  if ($('board').open) return
  if (navigator.userActivation?.hasBeenActive !== false) audio()
  if (state.intro < 1) return
  for (const hook of hooks) if (hook(code, e)) return
  if (code === 'PressAim') {
    if (!state.ball.held) return false
    state.ball.action.run()
    return true
  }
  const target = closest()
  if (code === 'KeyE') target ? target.run() : mount()
  if (code === 'KeyF') mount()
  const at = new T.Vector3(bike.x, bike.y || 0, bike.z).project(camera)
  if (
    code === 'KeyH' ||
    (code === 'touch' &&
      p.ride &&
      Math.hypot(e.clientX - innerWidth * 0.5 * (at.x + 1), e.clientY - innerHeight * 0.5 * (1 - at.y)) <
        69)
  ) {
    honk()
    cat.horn()
  }

  if (code === 'KeyR') warp(...home)
}
const showGuest = introductions()
const drawMap = navigation()
// A touch gesture can unlock sound on release, after the joystick has already moved.
addEventListener('pointerup', (e) => {
  if (e.pointerType === 'touch' && location.hash !== '#work') audio()
})
const { read, reset } = controls(action)
state.clearInput = reset
$('map').onclick = () => action('KeyM')
$('sound').onclick = () => {
  $('sound').setAttribute('aria-pressed', String(!mute()))
}
$('reset').onclick = () => action('KeyR')
let previous = performance.now(),
  lag = 0,
  stuck = 0
state.intro = 0
let shown = 0,
  duration = 5.34
let vehicle
function frame(now) {
  requestAnimationFrame(frame)
  const dt = Math.max(0, Math.min(0.08, (now - previous) / 1000))
  previous = now
  if (location.hash === '#work' || document.hidden) return
  // Remember held gamepad buttons while drawing so closing cannot immediately reopen the board.
  const input = read()
  if ($('board').open) {
    state.brush(dt)
    return
  }
  // An idle map needs no further WebGL work. DOM controls remain live.
  if (!state.atlas.step(dt)) return
  if (!state.map) {
    state.time += dt
    if (state.intro < 1) {
      shown += dt
      state.intro = clamp(shown / duration)
    }
    for (lag += dt; lag >= 1 / 120; lag -= 1 / 120) {
      if (state.intro === 1 && !state.ending)
        drive(1 / 120, input, ground, () => {
          cat.save()
          say('Lulù has decided to keep you.')
          warp(clamp(p.x, -119, 119), clamp(p.z, -62, 62))
          p.cool = 0.7
        })
      debris(1 / 120)
    }
    state.hint = ''
    for (const tick of ticks) tick(state.time, dt)
  }
  const target = closest()
  state.interaction = target
  showGuest(target)
  $('use').hidden = !target && (state.ball.watching || (!p.ride && near(p, bike.x, bike.z) > 3.3))
  setText(
    'verb',
    target
      ? typeof target.label === 'function'
        ? target.label()
        : target.label
      : p.ride
        ? 'Get off'
        : 'Ride',
  )
  const mode = p.ride ? p.vehicle || 'Symphony' : 'Walk'
  if (mode !== vehicle) {
    vehicle = mode
    document.body.classList.toggle('riding', p.ride)
    $('liftKey').hidden = $('wheelie').hidden = !p.ride || mode === 'Panda'
    $('hornKey').hidden = !p.ride
    setText('pace', p.ride ? 'Boost' : 'Sprint')
    setText('motion', p.ride ? 'Brake' : 'Jump')
    setText('jumpLabel', p.ride ? 'Brake' : 'Jump')
  }
  stuck = Math.hypot(input.x, input.z) > 0.4 && p.speed < 0.5 ? stuck + dt : 0
  $('reset').hidden = stuck < 1.6
  if (!p.ride) bike.y = ground(bike.x, bike.z)
  const catDist = cat.update(state.time, state.map ? 0 : dt)
  state.catView = clamp(1 - (catDist - 23) / 22) * 49
  const pose = presentation(lag * 120)
  state.follow = animate(state.time, state.map ? 0 : dt, pose, state.conversation, state.ball)
  sound(state.time, catDist)
  shoes.position.set(p.x, 0.056 + ground(p.x, p.z), p.z)
  tires.position.set(bike.x, 0.049 + ground(bike.x, bike.z), bike.z)
  tires.rotation.set(-Math.PI / 2, bike.a, 0, 'YXZ')
  setText('hint', state.hint || '')
  hud()
  const firstFrame = !state.painted
  draw(dt, pose)
  if (firstFrame) {
    // Budget the full sequence after compiling the scene. Hidden tabs and
    // blocked frames never spend the time reserved for the next shot.
    duration = clamp(5.74 - performance.now() / 1000, 4.48, 5.34)
    state.painted = true
  }
  drawMap()
}
requestAnimationFrame(frame)
