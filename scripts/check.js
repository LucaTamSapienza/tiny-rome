import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import { test } from 'node:test'
import { T } from '../dist/src/toys.js'
import { person, heroes } from '../dist/src/people.js'
import { bike, player, drive, mount, home, warp, solid } from '../dist/src/ride.js'
import { crossing, stride } from '../dist/src/stride.js'
import { spanRequired } from '../dist/src/framing.js'
import { previewHost } from './preview.js'

test('phone preview only selects a private LAN address', () => {
  const addr = (address) => ({ family: 'IPv4', internal: false, address })
  const other = { utun0: [addr('10.0.1.1')], en1: [addr('192.0.2.1')], en2: [addr('172.32.0.1')] }
  assert.equal(previewHost(other), undefined)
  for (const ip of ['10.0.0.1', '172.16.0.1', '172.31.0.1', '192.168.1.12']) {
    assert.equal(previewHost({ ...other, en0: [addr(ip)] }), ip)
  }
})

test('a shared link carries the public address and a picture that ships', () => {
  const { homepage } = JSON.parse(readFileSync('package.json', 'utf8'))
  const html = readFileSync('dist/index.html', 'utf8')
  assert.match(homepage, /^https:\/\/[^/]+(\/[^/]+)*$/)
  assert.ok(!html.includes('%SITE%'))
  const image = html.match(/property="og:image" content="([^"]+)"/)[1]
  assert.ok(image.startsWith(homepage + '/'))
  assert.ok(existsSync('dist' + image.slice(homepage.length)))
})

test('the ground 1.5 seconds ahead stays in frame in every compass direction', () => {
  const camera = new T.PerspectiveCamera(26, 1, 0.1, 1200)
  const point = new T.Vector3(),
    focus = new T.Vector3(),
    a = 0.746
  for (const ratio of [390 / 844, 844 / 390, 1280 / 800, 1920 / 1080, 1]) {
    camera.aspect = ratio
    camera.updateProjectionMatrix()
    // Cruise, accelerate and turn with the previous frame's camera lead at different heights.
    for (const [lead, lateral, height] of [
      [0.675, 0, 0.83],
      [0, 0, 0.83],
      [-0.2, 0.46, 0.83],
      [0.4, 0.15, 4.59],
      [0.5, -0.4, 2.56],
      [0.675, 0, 12.03],
      [0.25, 0, -3.49],
    ]) {
      for (const speed of [4, 7, 11, 20, 40]) {
        for (let i = 0; i < 360; i++) {
          const u = Math.sin((i * Math.PI) / 180) * speed,
            v = Math.cos((i * Math.PI) / 180) * speed
          const x = lead * u + lateral * v,
            z = lead * v - lateral * u
          const width = Math.max(spanRequired(u, v, x, z, ratio, height), 12)
          const distance = width / (2 * ratio * Math.tan((13 * Math.PI) / 180))
          focus.set(x, height, z)
          camera.position
            .set(Math.cos(a) * Math.SQRT1_2, Math.sin(a), Math.cos(a) * Math.SQRT1_2)
            .multiplyScalar(distance)
            .add(focus)
          camera.lookAt(focus)
          camera.updateMatrixWorld()
          for (const t of [0, 1.5]) {
            point.set(u * t, 0, v * t).project(camera)
            assert.ok(Math.max(Math.abs(point.x), Math.abs(point.y)) < 1)
          }
        }
      }
    }
  }
})

test('a shoe planted on the street stays fixed during stance', () => {
  const human = person(new T.Scene())
  const last = [null, null]
  let samples = 0
  for (let frame = 0; frame < 180; frame++) {
    const d = (frame * 4) / 60
    human.root.position.z = d
    human.pose(frame / 60, 0, 1, 0, 0, d / 2.48)
    for (const [i, l] of human.limbs.entries()) {
      if (l.contact) {
        const current = l.foot.getWorldPosition(new T.Vector3())
        if (last[i]) {
          assert.ok(current.distanceTo(last[i]) < 1e-6)
          samples++
        }
        last[i] = current
      } else last[i] = null
    }
  }
  assert.ok(samples > 130)
})

test('ride, lean, brake, dismount and sprint through a street prop', () => {
  const scene = new T.Scene(),
    render = heroes(scene)
  const [rider, vehicle] = scene.children
  let time = 0
  const tick = (frames, x = 0, z = 0, fast = false, space = false) => {
    let previous = rider.position.clone()
    for (let frame = 0; frame < frames; frame++) {
      for (let i = 0; i < 2; i++)
        drive(
          1 / 120,
          { x, z, fast, space },
          () => 0,
          () => assert.fail('table edge'),
        )
      render((time += 1 / 60), 1 / 60)
      if (player.seat > 0 && player.seat < 1) assert.ok(rider.position.distanceTo(previous) < 0.18)
      if (player.seat === 1) {
        for (const s of [-1, 1]) {
          const handle = vehicle.getObjectByName('grip' + s).getWorldPosition(new T.Vector3())
          const palm = rider.getObjectByName('palm' + s).getWorldPosition(new T.Vector3())
          assert.ok(handle.distanceTo(palm) < 0.00001)
        }
      }
      previous.copy(rider.position)
    }
  }
  tick(1)
  mount()
  tick(40)
  assert.equal(player.seat, 1)
  tick(310, 1, 0, true)
  assert.ok(player.x > home[0] + 95)
  tick(6, 0, -1)
  assert.ok(Math.abs(player.lean) > 0.25)
  tick(89, 0, 0, false, true)
  assert.ok(player.speed < 0.5)
  mount()
  tick(40)
  assert.equal(player.seat, 0)
  warp(...home)
  let hits = 0
  solid(home[0] + 3, home[1], 1, 2, (p, b) => {
    if (!p.boost) return false
    b.live = false
    hits++
    return true
  })
  tick(60, 1, 0, false)
  assert.equal(hits, 0)
  tick(40, 1, 0, true)
  assert.equal(hits, 1)
})

test('the tabby turns continuously and keeps planted paws on the desk in both directions', () => {
  for (const side of [-1, 1]) {
    assert.deepEqual(crossing(0, side), crossing(13, -side))
    for (const foot of [-1, 1]) {
      for (const pair of [-1, 1]) {
        let last,
          contacts = 0
        for (let frame = 180; frame <= 1380; frame++) {
          const point = stride(frame / 120, side, foot, pair)
          assert.ok(point.y >= 0)
          if (last && last.y < 1e-8 && point.y < 1e-8) {
            assert.ok(last.distanceTo(point) < 1e-6)
            contacts++
          }
          last = point
        }
        assert.ok(contacts > 500)
      }
    }
  }
})

test('fifty left and right turns under power and on the brakes', () => {
  const step = (x, z, fast, space) =>
    drive(
      1 / 120,
      { x, z, fast, space },
      () => 0,
      () => assert.fail('fell off desk'),
    )
  for (let i = 0; i < 50; i++) {
    const sign = i % 2 ? 1 : -1
    player.ride = true
    player.a = 0
    warp(0, 0)
    for (let j = 0; j < 90; j++) step(0, 1, i % 3 !== 0, false)
    const incoming = player.speed
    for (let j = 0; j < 18; j++) step(sign, 0, true, true)
    assert.ok(player.lean * sign > 0)
    assert.ok(player.speed < incoming && player.vz > 0)
    for (let j = 0; j < 110; j++) step(sign, 0, i % 5 === 0, false)
    assert.ok(player.vx * sign > 9 && Math.abs(player.vz) < 1)
  }
})

test('both scooters lift around the rear axle, keep their grip and settle on braking', () => {
  for (const model of ['Symphony', 'Peugeot 50', 'Panda']) {
    const scene = new T.Scene(),
      animate = heroes(scene)
    const [rider, sym, fifty] = scene.children
    player.vehicle = model
    player.ride = true
    player.a = 0
    warp(0, 0)
    const scooter = model === 'Peugeot 50' ? fifty : sym
    const front = scooter.children[0].children[0].children.find((w) => w.isGroup && w.position.z > 0.9)
    const back = scooter.children[0].children[0].children.find((w) => w.isGroup && w.position.z < -0.9)
    let top = 0,
      old = 0
    for (let i = 0; i < 180; i++) {
      const space = i >= 113
      drive(1 / 120, { x: 0, z: 1, space, wheelie: true }, () => 0, assert.fail)
      animate(i / 120, 1 / 120)
      assert.ok(Math.abs(old - player.pitch) < 0.05)
      old = player.pitch
      if (model === 'Panda') {
        assert.equal(player.pitch, 0)
        continue
      }
      const height = (w) => w.getWorldPosition(new T.Vector3()).y
      top = Math.max(top, height(front))
      assert.ok(Math.abs(height(back) - 0.391) < 0.01)
      for (const s of [-1, 1]) {
        const position = (root, name) => root.getObjectByName(name + s).getWorldPosition(new T.Vector3())
        assert.ok(position(scooter, 'grip').distanceTo(position(rider, 'palm')) < 1e-5)
      }
    }
    assert.ok(player.pitch < 0.001)
    if (model !== 'Panda') assert.ok(top > 1.5)
  }
  player.vehicle = 'Symphony'
})

test('running has an aerial phase, planted soles through turns and an even cadence', () => {
  const runner = person(new T.Scene())
  const last = [null, null]
  let steps = 0,
    flight = 0
  for (let frame = 0; frame < 600; frame++) {
    const t = frame / 120,
      a = t * 0.52
    runner.root.rotation.y = a
    runner.root.position.set(((1 - Math.cos(a)) * 7) / 0.52, 0, (Math.sin(a) * 7) / 0.52)
    runner.pose(t, 0, 1, 0, 0, (t * 7) / 3.4, false, 7)
    if (!runner.limbs.some((l) => l.contact)) flight++
    for (const [i, l] of runner.limbs.entries()) {
      if (!l.contact) {
        last[i] = null
        continue
      }
      const foot = l.foot.getWorldPosition(new T.Vector3())
      if (last[i]) assert.ok(last[i].distanceTo(foot) < 1e-6)
      else steps++
      last[i] = foot
    }
  }
  assert.ok(steps >= 20 && steps <= 22)
  assert.ok(flight > 150 && flight < 250)
})

test('the heel and toe clear the road without a mid-swing jump', () => {
  const runner = person(new T.Scene())
  for (const speed of [4, 7]) {
    const length = speed === 4 ? 2.48 : 3.4
    const past = [null, null]
    for (let i = 0; i < 600; i++) {
      const d = (i / 120) * speed
      runner.root.position.z = d
      runner.pose(i / 120, 0, 1, 0, 0, d / length, false, speed)
      for (const [j, l] of runner.limbs.entries()) {
        const sole = l.foot.getWorldPosition(new T.Vector3())
        if (past[j]) assert.ok(sole.distanceTo(past[j]) < 0.17)
        past[j] = sole
        for (const z of [-0.18, 0.28]) {
          assert.ok(l.foot.localToWorld(new T.Vector3(0, -0.112, z)).y >= -1e-6)
        }
      }
    }
  }
})

test('each guest has a distinct silhouette and a removable profile', async () => {
  const { cast, profile } = await import('../dist/src/team.js')
  const rows = Object.values(cast)
  assert.equal(new Set(rows.map((v) => v.cut)).size, rows.length)
  for (const guest of rows) {
    assert.ok(guest.name && guest.role && guest.line)
    if (guest.linkedin) assert.match(guest.linkedin, /^[a-z0-9-]+$/i)
    assert.ok(guest.height >= 0.9 && guest.height <= 1.08)
  }
  const standIn = profile('unassigned')
  assert.ok(!standIn.name && !standIn.linkedin && !standIn.cut)
})

test('shots from different distances must drop through the rim before touching the floor', async () => {
  const { hoop, launch, advance, timing } = await import('../dist/src/shot.js')
  const toss = (x, z, error, dt) => {
    const shot = launch(new T.Vector3(x, 2.4, z), error)
    for (let i = 0; i < 4 / dt; i++) {
      advance(shot, dt)
      if (shot.grounded) break
    }
    assert.ok(shot.grounded)
    return shot
  }
  for (const dt of [1 / 120, 1 / 60, 1 / 30, 0.08]) {
    for (const [x, z] of [
      [46.8, -7.34],
      [49, -5.24],
      [52, -9],
      [56, -7.34],
      [60, -6.717],
    ]) {
      const d = Math.hypot(hoop.x - x, hoop.z - z)
      assert.ok(toss(x, z, 0, dt).scored)
      assert.ok(!toss(x, z, timing(0, d).error, dt).scored)
    }
    const contact = Array.from({ length: 36 }, (_, i) => toss(50, -7.34, i * 0.1, dt))
    assert.ok(contact.some((s) => s.rim && !s.scored))
    assert.ok(contact.some((s) => s.bank))
    assert.ok(contact.some((s) => (s.rim || s.bank) && s.scored))
  }
  const up = launch(new T.Vector3(hoop.x, 2.48, hoop.z), 0)
  advance(up, 0.2)
  assert.ok(up.pos.y > hoop.y && !up.scored)
  assert.ok(timing(0.4, 8).half < timing(0.4, 3).half)
})

test('both edges of the green band are playable at short and long range', async () => {
  const { hoop, launch, advance, timing } = await import('../dist/src/shot.js')
  for (const d of [2.28, 3.8, 5.6, 7.44, 12, 16]) {
    const { sweet, half } = timing(0, d)
    for (const a of [-0.71, 0, Math.min(0.492, Math.asin(Math.min(1, 3.2 / d)))])
      for (const offset of [-1, 0, 1]) {
        const origin = new T.Vector3(
          hoop.x + Math.cos(a) * (d - 0.56),
          2.394,
          hoop.z + Math.sin(a) * (d - 0.56),
        )
        const shot = launch(origin, timing(1.14 * (sweet + offset * half), d).error)
        for (let i = 0; i < 180 && !shot.scored; i++) advance(shot, 1 / 60)
        assert.ok(shot.scored, [d, a, offset].join(' / '))
      }
  }
})
