import { state } from './set.js'
import { player as p } from './ride.js'
let ctx, bus, engine, throttle, rumble, fur, grit, prepared

// Opening an audio device can stall the first steering input. Prepare it
// before the first shot and keep the mixer off until a user gesture.
export function prepareAudio() {
  try {
    prepared = new AudioContext()
    if (prepared.state === 'running') prepared.suspend()
  } catch {
    prepared = undefined
  }
}
export function audio() {
  if (ctx) {
    if (ctx.state === 'suspended') ctx.resume()
    return
  }
  if (!prepared) prepareAudio()
  if (!prepared) return
  ctx = prepared
  if (ctx.state === 'suspended') ctx.resume()
  bus = ctx.createGain()
  bus.gain.value = 0.35
  bus.connect(ctx.destination)
  grit = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate)
  const samples = grit.getChannelData(0)
  for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1
  function loop(hz, type) {
    const o = ctx.createOscillator(),
      amp = ctx.createGain(),
      filter = ctx.createBiquadFilter()
    filter.frequency.value = 185
    filter.Q.value = 1.5
    amp.gain.value = 0
    o.frequency.value = hz
    o.type = type
    o.connect(filter).connect(amp).connect(bus)
    o.start()
    return [o, amp.gain]
  }
  ;[engine, throttle] = loop(52, 'sawtooth')
  ;[rumble, fur] = loop(29, 'triangle')
}
export function mute() {
  if (!ctx) audio()
  if (!bus) return true
  bus.gain.value = bus.gain.value ? 0 : 0.35
  return bus.gain.value === 0
}
export function note(start, duration, volume = 0.25, wave = 'sine', end = start, delay = 0) {
  if (ctx?.state !== 'running') return
  const now = ctx.currentTime + delay,
    amp = ctx.createGain(),
    hiss = wave === 'noise'
  const src = hiss ? ctx.createBufferSource() : ctx.createOscillator()
  let f
  if (hiss) {
    src.buffer = grit
    const filter = ctx.createBiquadFilter()
    filter.type = 'bandpass'
    f = filter.frequency
    src.connect(filter).connect(amp)
  } else {
    src.type = wave
    f = src.frequency
    src.connect(amp)
  }
  f.setValueAtTime(start, now)
  f.exponentialRampToValueAtTime(end, now + duration)
  amp.gain.setValueAtTime(0.0001, now)
  amp.gain.linearRampToValueAtTime(volume, now + 0.009)
  amp.gain.exponentialRampToValueAtTime(0.0001, now + duration)
  amp.connect(bus)
  src.start(now)
  src.stop(now + duration + 0.01)
}
export function honk() {
  for (const f of [391, 493]) {
    note(f, 0.32, 0.11, 'square', f * 0.96)
    note(f, 0.19, 0.09, 'square', f * 1.03, 0.22)
  }
}
export function smash(kind, level = 1) {
  const f = kind === 'urn' ? 1538 : kind === 'wall' ? 91 : 221
  note(f, 0.3, level * 0.41, 'triangle', f * 0.64)
  note(f * 4, 0.42, level * 0.8, 'noise', 128)
  for (let i = 0; i < 4; i++) note(f * (1.14 + i * 0.34), 0.18, level * 0.17, 'sine', f * 0.84, 0.069 * i)
}
export function sound(t, cat) {
  if (ctx?.state !== 'running') return
  const now = ctx.currentTime
  if (state.map) {
    throttle.setTargetAtTime(0, now, 0.12)
    fur.setTargetAtTime(0, now, 0.12)
    return
  }
  ambience(t)
  engine.frequency.setTargetAtTime(44 + p.speed * 3.4 + Math.sin(39 * t) * 2, now, 0.046)
  throttle.setTargetAtTime(p.ride ? 0.071 + 0.005 * p.speed : 0, now, 0.09)
  rumble.frequency.value = 32 + Math.sin(t * 8) * 3
  fur.setTargetAtTime(Math.max(0, 1 - cat / 47) * (0.43 + 0.12 * Math.sin(5 * t)), now, 0.08)
}

// A felt hammer, a slightly stretched overtone series and a quieter second string.
function piano(f, velocity, delay = 0) {
  note(2500, 0.061, velocity * 0.32, 'noise', 337, delay)
  for (const [ratio, strength, decay] of [
    [1, 1, 3.8],
    [1.002, 0.33, 2.38],
    [2.001, 0.49, 1.9],
    [3.005, 0.148, 1.16],
    [4.011, 0.092, 0.62],
    [6.028, 0.051, 0.37],
  ]) {
    const pitch = f * ratio
    note(pitch, decay, velocity * strength, 'sine', pitch * 0.999, delay)
  }
}
const harmony = [
  [49, 56, 63, 68, 72, 78],
  [46, 53, 61, 65, 68, 77],
  [41, 48, 60, 67, 68, 75],
  [44, 51, 60, 63, 70, 77],
  [42, 49, 58, 65, 68, 73],
  [46, 53, 60, 65, 70, 77],
  [39, 46, 58, 65, 68, 75],
  [44, 51, 58, 63, 72, 75],
]
let beat = 0,
  due = 0,
  bells = -1,
  step = 0,
  stopped = false
function ambience(t) {
  if (t > due) {
    // Each recovered component changes the voicing of the next phrase.
    const chord = harmony[(Math.floor(beat / 12) + state.parts.size) % 8]
    const pattern = [0, null, 3, 2, 4, null, 1, null, 5, 3, null, null]
    const index = pattern[beat % 12]
    const pitch = (n) => 440 * 2 ** ((n - 69) / 12)
    if (index !== null) piano(pitch(chord[index]), index === 0 ? 0.104 : 0.078)
    if (beat % 12 === 8 && state.parts.size % 2) piano(pitch(chord[4]), 0.034, 0.23)
    due = t + 0.323 + 0.063 * state.night
    beat++
  }
  if (Math.floor(t / 48) > bells) {
    bells = Math.floor(t / 48)
    for (let i = 0; i < 2; i++)
      for (const r of [1, 2.02, 2.43, 3.04]) note(325 * r, 3.145, 0.052 / r, 'sine', 323 * r, i * 1.17)
  }
  if (Math.floor(p.cycle * 2) > step && !p.ride && p.y <= p.floor + 0.02 && p.speed > 0.5) {
    step = Math.floor(p.cycle * 2)
    note(585, 0.122, 0.092, 'noise', 123)
  }
  if (!stopped && p.brake && p.speed > 6) note(1798, 0.589, 0.266, 'noise', 471)
  stopped = p.brake
}
export function silence(quiet) {
  if (!ctx) return
  if (quiet) ctx.suspend()
  else ctx.resume()
}
addEventListener('visibilitychange', () => silence(document.hidden || location.hash === '#work'))
addEventListener('hashchange', () => silence(location.hash === '#work'))
