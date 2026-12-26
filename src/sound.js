import { state } from './set.js'
import { player as p } from './ride.js'
let ctx, bus, engine, throttle, rumble, fur, grit
export function audio() {
  if (ctx) {
    if (ctx.state === 'suspended') ctx.resume()
    return
  }
  ctx = new AudioContext()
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
  else bus.gain.value = bus.gain.value ? 0 : 0.35
  return bus.gain.value === 0
}
export function note(start, duration, volume = 0.25, wave = 'sine', end = start, delay = 0) {
  if (!ctx) return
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
  if (!ctx) return
  const now = ctx.currentTime
  engine.frequency.setTargetAtTime(44 + p.speed * 3.4 + Math.sin(39 * t) * 2, now, 0.046)
  throttle.setTargetAtTime(p.ride ? 0.071 + 0.005 * p.speed : 0, now, 0.09)
  rumble.frequency.value = 32 + Math.sin(t * 8) * 3
  fur.setTargetAtTime(Math.max(0, 1 - cat / 47) * (0.43 + 0.12 * Math.sin(5 * t)), now, 0.08)
}
