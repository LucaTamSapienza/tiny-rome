import { T, box, ball, tube, group, span, clamp, ease, mix, pi, shape } from './toys.js'
import { scene, terrain, state, say, shade, canvasMap } from './set.js'
import { player as p, near } from './ride.js'
const fur = '#907767',
  seal = '#42343b',
  tan = '#bd9876',
  ivory = '#ffdfb6',
  ear = '#cc7868'

function makeEar(parent, side) {
  const shell = group(parent, side * 5.81, 4.81, 0.12)
  shell.rotation.z = -side * 0.51
  const points = [],
    colors = []
  const triangle = (tone, a, b, c) => {
    points.push(...a, ...b, ...c)
    const color = new T.Color(tone)
    for (let i = 0; i < 3; i++) colors.push(color.r, color.g, color.b)
  }
  // The pink patch and the rim share vertices around the fold.
  const outside = [
    [-3.72, -1.7, 3.8],
    [3.72, -1.7, 3.8],
    [0, 5.77, 0.92],
  ]
  const inside = [
    [-2.81, -0.971, 3.49],
    [2.81, -0.971, 3.49],
    [0, 4.54, 1.34],
  ]
  const back = [0, -1.59, -3.47]
  for (let i = 0; i < 3; i++) {
    const n = (i + 1) % 3
    triangle(seal, outside[i], outside[n], inside[i])
    triangle(seal, inside[i], outside[n], inside[n])
    triangle(fur, outside[n], outside[i], back)
    triangle(ear, inside[i], inside[n], [0, 1.05, 2.44])
  }
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(points, 3))
  g.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
  g.computeVertexNormals()
  shape(shell, g, new T.MeshLambertMaterial({ vertexColors: true }), 0, 0, 0).receiveShadow = false
  return shell
}

function coatPattern(belly = false) {
  const width = belly ? 768 : 1024
  return canvasMap(width, width / 2, (c, w, h) => {
    const pixels = c.createImageData(w, h)
    const palette = belly ? [tan, '#9b795f', '#d4ad81'] : [fur, seal, tan]
    const rgb = palette.map((tone) =>
      new T.Color(tone)
        .convertLinearToSRGB()
        .toArray()
        .map((n) => n * 255),
    )
    for (let row = 0; row < h; row++) {
      const angle = (pi * (row + 0.5)) / h,
        y = Math.cos(angle),
        r = Math.sin(angle)
      for (let col = 0; col < w; col++) {
        const a = (2 * pi * (col + 0.5)) / w,
          x = -r * Math.cos(a),
          z = r * Math.sin(a)
        const ribbon = Math.cos(x * 31 + 1.6 * Math.sin(z * 6 + x * 11) + y)
        const edge = 0.29 + 0.42 * Math.abs(z) + (belly ? 0.114 : 0)
        const stripe = ease(0.5 + (ribbon - edge) * 2.34)
        const underside = ease((-y - 0.39) * 16)
        const k = 4 * (row * w + col)
        for (let i = 0; i < 3; i++)
          pixels.data[k + i] = mix(mix(rgb[0][i], rgb[1][i], stripe), rgb[2][i], underside)
        pixels.data[k + 3] = 255
      }
    }
    c.putImageData(pixels, 0, 0)
  })
}

// Roll a single tapered tube along the curl, including both round ends.
function curledTail(cat) {
  const segments = 112,
    sides = 32
  const mesh = new T.PlaneGeometry(1, 1, segments, sides)
  const { position, uv } = mesh.attributes
  for (let i = 0; i < position.count; i++) {
    const u = uv.getX(i),
      b = 2 * pi * uv.getY(i)
    const t = (u - 0.077) / 0.846
    const a = pi * 0.95 - clamp(t) * 2.923
    const radius = 3.63 - 0.48 * ease(t)
    const tip = clamp((t - clamp(t)) * 11, -1, 1)
    const ring = radius * Math.sqrt(1 - tip * tip)
    const radial = Math.cos(b) * ring
    const axial = radius * tip
    position.setXYZ(
      i,
      -10 + (15 + radial) * Math.cos(a) + axial * Math.sin(a),
      3.42 + 0.316 * Math.cos(2 * a) + Math.sin(b) * ring * 0.922,
      1 + (16 + radial) * Math.sin(a) - axial * Math.cos(a),
    )
  }
  mesh.computeVertexNormals()
  const normal = mesh.attributes.normal
  const avg = new T.Vector3(),
    other = new T.Vector3()
  for (let i = 0; i <= segments; i++) {
    const opposite = i + (segments + 1) * sides
    avg.fromBufferAttribute(normal, i).add(other.fromBufferAttribute(normal, opposite)).normalize()
    for (const j of [i, opposite]) normal.setXYZ(j, avg.x, avg.y, avg.z)
  }
  const map = canvasMap(1024, 16, (c, w, h) => {
    c.fillStyle = fur
    c.fillRect(0, 0, w, h)
    c.fillStyle = seal
    for (let i = 0; i < 7; i++) c.fillRect((0.062 + i * 0.113) * w, 0, w * (0.051 - 0.001 * i), h)
    c.fillRect(0.846 * w, 0, w, h)
  })
  shape(cat, mesh, new T.MeshLambertMaterial({ map }), 0, 0, 0)
}

function legCoat() {
  const map = canvasMap(16, 256, (c, w, h) => {
    const tint = c.createLinearGradient(0, 0, 0, h)
    tint.addColorStop(0.41, tan)
    tint.addColorStop(0.72, fur)
    c.fillStyle = tint
    c.fillRect(0, 0, w, h)
    c.fillStyle = seal
    for (const y of [0.504, 0.635, 0.767]) c.fillRect(0, y * h, w, 11)
  })
  return new T.MeshLambertMaterial({ map })
}
// One continuous surface. Only the reach changes in length, the paw keeps its volume.
function foreleg(body, side, material) {
  const n = 24,
    rings = 32
  const g = new T.PlaneGeometry(1, 1, n, rings)
  const arm = shape(body, g, material, 0, 0, 0)
  arm.frustumCulled = false
  const { position, normal } = g.attributes
  const startX = 9 + side * 3.4
  const vertices = Array.from({ length: position.count }, (_, i) => {
    const t = g.attributes.uv.getY(i)
    const angle = (g.attributes.uv.getX(i) - 0.25) * 2 * pi
    const cap = Math.sqrt(Math.max(0, 1 - clamp((t - 0.8) / 0.2) ** 2))
    return {
      x: Math.cos(angle) * (2.68 - 0.49 * ease(t / 0.51) + 0.51 * ease((t - 0.52) / 0.28)) * cap,
      y: Math.sin(angle) * (2.55 - 0.82 * ease(t / 0.71)) * cap,
      drift: ease(t / 0.79),
      reach: clamp(t / 0.55),
      tip: Math.max(0, (t - 0.55) / 0.45) * 5.94,
    }
  })
  const last = new T.Vector3(Infinity, 0, 0)
  return (target) => {
    if (last.equals(target)) return
    last.copy(target)
    for (let i = 0; i < vertices.length; i++) {
      const v = vertices[i]
      position.setXYZ(
        i,
        mix(startX, target.x, v.drift) + v.x,
        mix(4.4, target.y + 1.57, v.drift) + v.y,
        mix(6.17, target.z - 3.27, v.reach) + v.tip,
      )
    }
    position.needsUpdate = true
    g.computeVertexNormals()
    // Close the normal seam on the inside of each ring.
    for (let row = 0; row <= rings; row++) {
      const i = row * (n + 1)
      normal.setXYZ(i + n, normal.getX(i), normal.getY(i), normal.getZ(i))
    }
  }
}
// Taper each cheek and forehead marking against the curved face.
function mark(face, x, y, dx, dy, radius) {
  const strip = new T.PlaneGeometry(1, 1, 6, 24)
  const { position, uv } = strip.attributes
  const length = Math.hypot(dx, dy)
  for (let i = 0; i < position.count; i++) {
    const f = uv.getY(i)
    const r = radius * (uv.getX(i) * 2 - 1) * Math.pow(Math.sin(pi * f), 0.66)
    const a = x + dx * f + (r * dy) / length,
      b = y + dy * f - (r * dx) / length
    position.setXYZ(i, a, b, 7.71 * Math.sqrt(1 - (a / 9.33) ** 2 - (b / 7.33) ** 2) + 0.04)
  }
  strip.computeVertexNormals()
  shape(face, strip, seal, 0, 0, 0).castShadow = false
}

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
function paw(g, toesOnly = false) {
  const pad = group(g)
  if (!toesOnly) ball(pad, tan, 0, 1.58, 0, 2.7, 1.86, 3.8, true)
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
  let wake = 0,
    hit = -9,
    trip = -40,
    side = -1,
    next = 64,
    rescue = -8
  const coat = group(body, -2, 8.9, -2)
  // Put the tabby markings directly on the ellipsoid, tapering at the flanks.
  shape(
    coat,
    new T.SphereGeometry(1, 48, 32),
    new T.MeshLambertMaterial({ map: coatPattern(), flatShading: true }),
    0,
    0,
    0,
    24,
    11.4,
    15.3,
  )
  shape(
    body,
    new T.SphereGeometry(1, 32, 20),
    new T.MeshLambertMaterial({ map: coatPattern(true) }),
    -4,
    5.1,
    8,
    17,
    5.5,
    9,
  )
  curledTail(cat)
  shape(face, new T.SphereGeometry(1, 56, 32), fur, 0, 0, 0, 9.33, 7.33, 7.71)
  for (let j = -2; j <= 2; j++) {
    mark(face, j * 1.42, 2.38 + Math.abs(j) * 0.213, j * 0.473, 4.64 - Math.abs(j) * 0.695, 0.409)
  }
  const legMaterial = legCoat()
  for (const s of [-1, 1]) {
    ears.push(makeEar(face, s))
    eyes.push(makeEye(face, s))
    for (let i = 0; i < 3; i++) {
      mark(face, s * 5.624, -2.36 + 1.311 * i, s * 2.694, 0.859, 0.266)
      span(
        face,
        ivory,
        [s * 2.16, -2.16, 7.73],
        [s * (10.44 + i * 0.48), -4.34 + i * 1.51, 8.86],
        0.074,
      ).castShadow = false
    }
    ball(face, ivory, s * 1.45, -1.94, 7.142, 2.17, 1.6, 1.31, true)
    const foot = paw(cat, true)
    foot.position.set(11 + s * 3.46, 0, 14.55)
    paws.push(foot)
    arms.push(foreleg(body, s, legMaterial))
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
      arms[i](paws[i].position)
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
