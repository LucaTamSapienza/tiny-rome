import { T, box, ball, tube, group, span, clamp, ease, mix, pi, shape } from './toys.js'
import { scene, terrain, state, say, shade, canvasMap } from './set.js'
import { player as p, near } from './ride.js'
const fur = '#907767',
  seal = '#42343b',
  tan = '#bd9876',
  ivory = '#ffdfb6',
  ear = '#cc7868'

// Wrap the iris around the head. Both poses share the same tapered corners.
function makeEye(face, side) {
  const map = canvasMap(256, 200, (c, w, h) => {
    const color = c.createLinearGradient(0, 0, 0, h)
    for (const [stop, ink] of [
      [0, '#30222a'],
      [0.072, '#35232c'],
      [0.084, '#789031'],
      [0.72, '#bada55'],
      [0.95, '#dcdf72'],
      [0.972, '#49322d'],
    ])
      color.addColorStop(stop, ink)
    c.fillStyle = color
    c.fillRect(0, 0, w, h)
    for (const [x, y, rx, ry, ink] of [
      [128, 99, 39, 93, '#271921'],
      [93, 52, 16, 16, '#fffde3'],
      [163, 128, 7, 7, '#ecfcd6'],
    ]) {
      c.fillStyle = ink
      c.beginPath()
      c.ellipse(x, y, rx, ry, 0, 0, 2 * pi)
      c.fill()
    }
  })
  const patch = new T.PlaneGeometry(1, 1, 32, 14),
    { position, uv } = patch.attributes,
    shut = position.clone()
  for (let i = 0; i < position.count; i++) {
    const u = uv.getX(i) * 2 - 1,
      v = uv.getY(i) * 2 - 1
    const width = Math.sqrt(Math.max(0, 1 - u * u))
    const x = side * 3.59 + 1.91 * u,
      base = 0.62 + 0.19 * side * u
    for (const pose of [position, shut]) {
      const closed = pose === shut
      const y = base + (closed ? -0.54 * width * width + 0.18 * width * v : 1.47 * width * v)
      const z = 7.71 * Math.sqrt(1 - (x / 9.33) ** 2 - (y / 7.33) ** 2)
      pose.setXYZ(i, x, y, z + 0.047 + (closed ? 0 : 0.31 * width * width * (1 - v * v)))
    }
  }
  patch.morphAttributes.position = [shut]
  patch.computeVertexNormals()
  const iris = new T.MeshBasicMaterial({ map }),
    lid = new T.MeshBasicMaterial({ color: '#3c2a31' })
  const eye = new T.Mesh(patch, iris)
  face.add(eye)
  return (open, dt) => {
    const closed = mix(eye.morphTargetInfluences[0], open ? 0 : 1, 1 - Math.exp(-dt * 24))
    eye.morphTargetInfluences[0] = closed
    eye.material = closed > 0.84 ? lid : iris
  }
}
function paw(g) {
  const pad = group(g)
  ball(pad, tan, 0, 1.58, 0, 2.7, 1.86, 3.8, true)
  for (let i = -1; i <= 1; i++)
    ball(pad, ivory, i * 1.41, 1.33, 2.27 - Math.abs(i) * 0.499, 1.15, 1.29, 1.79, true)
  return pad
}
export function lulu() {
  const cat = group(scene, -96, 0, -49),
    body = group(cat),
    face = group(cat, 10, 7.53, 8)
  const track = { x: -96, z: -49 },
    eyes = [],
    ears = [],
    paws = [],
    arms = [],
    feet = []
  const up = new T.Vector3(0, 1, 0),
    wrist = new T.Vector3()
  let wake = 0,
    hit = -9,
    trip = -40,
    side = -1,
    next = 64,
    rescue = -8
  const coat = group(body, -2, 8.9, -2)
  // Put the tabby markings directly on the ellipsoid, tapering at the flanks.
  const geometry = new T.SphereGeometry(1, 76, 44).toNonIndexed(),
    colors = []
  const pos = geometry.attributes.position
  for (let i = 0; i < pos.count; i += 3) {
    const x = pos.getX(i),
      y = pos.getY(i),
      z = pos.getZ(i)
    const ribbon = Math.cos(x * 31 + 1.6 * Math.sin(z * 6 + x * 11) + y)
    const color = new T.Color(y < -0.42 ? tan : ribbon > 0.29 + 0.42 * Math.abs(z) ? seal : fur)
    for (let k = 0; k < 3; k++) colors.push(color.r, color.g, color.b)
  }
  geometry.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
  shape(
    coat,
    geometry,
    new T.MeshLambertMaterial({ vertexColors: true, flatShading: true }),
    0,
    0,
    0,
    24,
    11.4,
    15.3,
  )
  ball(body, tan, -4, 5.1, 8, 17, 5.5, 9, true)
  // The tail curls forward around the haunches.
  for (let j = 0; j < 38; j++) {
    const a = pi * 0.95 - j * 0.079
    const tail = ball(
      cat,
      j > 34 || j % 5 < 2 ? seal : fur,
      -10 + 15 * Math.cos(a),
      3.29 + 0.511 * Math.cos(2 * a),
      1 + 16 * Math.sin(a),
      3.96,
      3.34,
      3.42,
      true,
    )
    tail.rotation.y = a
  }
  shape(face, new T.SphereGeometry(1, 56, 32), fur, 0, 0, 0, 9.33, 7.33, 7.71)
  for (let j = -2; j <= 2; j++) {
    const stripe = ball(face, seal, j * 2.08, 4.57, 5.66 - j * j * 0.295, 0.614, 3.31, 0.501)
    stripe.rotation.set(-0.756, 0, -j * 0.21)
  }
  for (const s of [-1, 1]) {
    const e = group(face, s * 5.61, 4.21, 0.51)
    ears.push(e)
    e.rotation.z = -s * 0.51
    tube(e, seal, 0, 2, 0, 4.42, 7.32, 0.08, 3).rotation.y = pi
    tube(e, ear, 0, 2.41, 1.39, 3.16, 5.5, 0.04, 3).rotation.y = pi
    eyes.push(makeEye(face, s))
    for (let i = 0; i < 3; i++) {
      const a = group(face, s * 6.91, -1.34 + i * 1.43, 4.48)
      a.rotation.y = s * 0.78
      ball(a, seal, 0, 0, 0, 1.91, 0.43, 0.518).rotation.z = s * 0.29
      span(face, ivory, [s * 2.16, -2.16, 7.73], [s * (10.44 + i * 0.48), -4.34 + i * 1.51, 8.86], 0.074)
    }
    ball(face, ivory, s * 1.45, -1.94, 7.142, 2.17, 1.6, 1.31, true)
    const foot = paw(cat)
    foot.position.set(11 + s * 3.46, 0, 14.55)
    paws.push(foot)
    const arm = group(body)
    const shoulder = new T.Vector3(9 + s * 3.4, 4.4, 6.17)
    tube(arm, fur, 0, 0.5, 0, 2.77, 1, 0.77, 18)
    for (const y of [0.44, 0.61, 0.78]) tube(arm, seal, 0, y, 0, 2.86 - y * 0.62, 0.061, 0.987, 18)
    arms.push({ arm, shoulder })
    for (const j of [-1, 1]) {
      const leg = group(cat, s * 14, 0, j * 6)
      paw(leg)
      tube(leg, fur, 0, 14, 0, 2.34, 24, 1.45)
      for (let i = 0; i < 4; i++) tube(leg, seal, 0, 4 + i * 3, 0, 2.63 + i * 0.177, 1.07)
      feet.push(leg)
    }
  }
  tube(face, '#a94e45', 0, -1.12, 8.35, 0.27, 1.26, 4.5, 3)
  ball(face, ivory, 0, -3.18, 6.28, 2.36, 1.34, 1.38)
  face.rotation.y = -0.12
  const loose = Array.from({ length: 11 }, (_, i) =>
    box(scene, i % 2 ? '#ee663e' : '#ffb84c', 0, 0, 0, 0.71, 0.285, 0.381, true),
  )
  const shadow = shade(scene, -96, -49, 67, 48, 0.087)
  const spare = paw(scene)
  terrain.push((x, z) => {
    if (state.time - trip < 13) return 0
    const a = (x - cat.position.x) / 28,
      b = (z - cat.position.z) / 20
    const back =
      1 - ((x - cat.position.x + 2 * cat.scale.x) / 24) ** 2 - ((z - cat.position.z + 2) / 15.3) ** 2
    const base = 1 - a * a - b * b
    return Math.max(0, 20 * base, back > 0 ? 9.27 + 11.48 * Math.sqrt(back) : 0, Math.min(9.27, base * 38))
  })
  function horn() {
    if (state.time - hit > 6) wake = 0
    hit = state.time
    wake++
    if (wake === 1) say('Lulù twitched an ear. Honk again?', 1.8)
    if (wake === 2) say('That eye was closed a second ago.', 1.8)
    if (wake >= 3) {
      wake = 3
      say('Your insurance does not cover this.', 2)
      next = state.time + 1.35
    }
  }
  function save() {
    rescue = state.time
  }
  function update(t, dt) {
    const phase = t - trip
    if (!state.ending && t > next && phase > 14) {
      trip = t
      side *= -1
      next = t + 84
    }
    const w = clamp((t - trip) / 13),
      lift = ease(w * 7) * ease((1 - w) * 7)
    const pulse = Math.sin(t * 2.18),
      age = t - hit
    cat.position.set(mix(-side * 96, side * 96, ease(w)), 28 * lift, -49 + lift * 49)
    cat.scale.x = -side
    cat.rotation.y = -side * 0.13
    track.x = cat.position.x
    track.z = cat.position.z
    for (const [i, brick] of loose.entries()) {
      brick.visible = lift === 0
      brick.position.set(
        track.x + (i - 5) * 1.32,
        0.19 + 0.175 * Math.abs(Math.sin(t * 9 + i)),
        track.z + 21 + Math.sin(i) * 1.09,
      )
      brick.rotation.y = i * 1.392
    }
    shadow.position.set(track.x, 0.068, track.z)
    body.scale.y = 1 + 0.025 * pulse
    const alert = Math.max(state.swat || 0, wake && age < 5 ? 2 * clamp(5 - age) : 0)
    const looking =
      state.intro < 0.44 ? 1 : Math.max(ease((state.ending - 1.42) / 1.2), clamp(alert * 0.41))
    face.position.set(9.78, 9.91 + 0.24 * alert + 0.14 * pulse + looking * 1.95, 11.93)
    face.rotation.x = 0.087 + pulse * 0.018 - looking * 0.64
    face.rotation.y = state.intro < 0.44 ? 0.42 + 0.33 * Math.cos(state.intro * 23) : -0.12 + looking * 0.53
    ears[0].rotation.z = 0.51 + Math.sin(age * 19) * 0.36 * clamp(1 - age)
    for (let i = 0; i < 2; i++) {
      const open = state.intro < 0.36 || (i === 0 && (state.ending > 2.91 || (age < 6 && wake >= 2)))
      eyes[i](open, dt)
      paws[i].position.z =
        14.55 + (i ? 1 : 0) * (age < 1.4 && wake >= 3 ? Math.sin((age * pi) / 1.4) * 9 : 0)
      paws[i].position.y = i ? state.swat || 0 : 0
      if (i) paws[i].position.x = 14.46 + (state.reach || 0)
      const { arm, shoulder } = arms[i]
      wrist.copy(paws[i].position)
      wrist.y += 1.78
      wrist.z -= 1.11
      wrist.sub(shoulder)
      arm.position.copy(shoulder)
      arm.scale.y = wrist.length()
      arm.quaternion.setFromUnitVectors(up, wrist.normalize())
    }
    const passing = w > 0 && w < 1 && near(p, track.x, track.z) < 74 && !state.map
    body.visible = face.visible = !passing
    for (let i = 0; i < feet.length; i++) {
      const leg = feet[i],
        a = 10 * t + (i === 0 || i === 3 ? 0 : pi)
      leg.position.y = -28 * lift + Math.max(0, Math.sin(a)) * 5.2
      leg.position.x = (i < 2 ? -14 : 14) + Math.cos(a) * 5
      const v = leg.getWorldPosition(new T.Vector3())
      const lateral = Math.abs(v.x - p.x - (v.z - p.z))
      leg.visible = lift > 0.11 && (!passing || (!state.office && lateral > 9 && near(p, v.x, v.z) > 8))
    }
    for (const node of cat.children) if (node.isMesh || paws.includes(node)) node.visible = !passing
    const r = t - rescue
    spare.visible = r < 1.17
    spare.position.set(p.x, 1 + Math.abs(r - 0.54) * 20, p.z)
    return near(p, track.x, track.z)
  }
  function settle() {
    side = track.x > 0 ? 1 : -1
    trip = state.time - 16
    next = state.time + 72
  }
  return { update, horn, save, cat, track, settle }
}
