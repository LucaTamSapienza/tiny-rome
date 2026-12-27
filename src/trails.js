import { T, box, clamp, random } from './toys.js'
import { scene, ticks, state, ground } from './set.js'
import { player as p } from './ride.js'

export function trails() {
  const motes = [],
    treads = []
  const make = (count, dust) =>
    Array.from({ length: count }, () => {
      const mat = new T.MeshBasicMaterial({
        transparent: true,
        opacity: 0.5,
        depthWrite: false,
        color: dust ? '#ffd060' : '#541d40',
      })
      const m = box(scene, mat, 0, 0, 0, 0.1, 0.1, 0.1)
      m.castShadow = false
      m.visible = false
      return m
    })
  motes.push(...make(26, true))
  treads.push(...make(42, false))
  let last = 0,
    ii = 0,
    jj = 0
  ticks.push((t, dt) => {
    const skidding = p.brake || Math.abs(p.lean) > 0.43
    if (p.ride && p.speed > 3 && p.y - p.floor < 0.15 && t - last > 0.029) {
      last = t
      const u = Math.sin(p.a),
        v = Math.cos(p.a),
        x = p.x - 0.97 * u,
        z = p.z - 0.97 * v
      const m = motes[ii++ % motes.length]
      m.start = t
      m.visible = true
      m.position.set(x + random() * 0.22, p.y + 0.24, z + random() * 0.22)
      m.rotation.set(p.a, t, t)
      m.scale.setScalar((p.boost ? 0.176 : 0.092) * (0.53 + random()))
      m.material.color.set(skidding ? '#fff1c8' : p.boost ? '#ffbc41' : '#db9576')
      if (skidding) {
        const tread = treads[jj++ % treads.length]
        tread.visible = true
        tread.start = t
        tread.position.set(x, ground(x, z) + 0.06, z)
        tread.rotation.y = Math.atan2(p.vx, p.vz)
        tread.scale.set(0.145, 0.013, 0.73)
      }
    }
    for (const m of motes) {
      if (!m.visible) continue
      m.position.y += dt * 1.29
      m.rotation.x += dt * 7
      m.material.opacity = clamp(1 - (t - m.start) * 2.65)
      if (!m.material.opacity) m.visible = false
    }
    for (const m of treads)
      if (m.visible) {
        m.material.opacity = 0.56 * clamp(1 - (t - m.start) / 1.43)
        if (!m.material.opacity) m.visible = false
      }
  })
}

// Tiny glints of dust in the low sun. Keep them fixed in the world while
// the camera tracks, then fade out when the lamp takes over.
export function dust() {
  const grains = new T.BufferGeometry(),
    positions = []
  for (let i = 0; i < 680; i++)
    positions.push(random() * 256 - 128, 0.65 + random() * 11, random() * 144 - 72)
  grains.setAttribute('position', new T.Float32BufferAttribute(positions, 3))
  const motes = new T.Points(
    grains,
    new T.ShaderMaterial({
      uniforms: { time: { value: 0 }, sunlight: { value: 1 } },
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
      vertexShader: `
      uniform float time;
      varying float glint;
      void main(){
        float phase = time * 0.79 + position.z;
        vec3 drift = vec3(sin(phase + position.x),cos(phase)*0.43,cos(phase*0.52));
        vec4 v = modelViewMatrix * vec4(position + drift,1.);
        gl_Position = projectionMatrix*v;
        glint = pow(.5+.5*sin(phase*2.7),2.) * (1.-smoothstep(44.,125.,-v.z));
        gl_PointSize = clamp(174./-v.z,1.,9.);
      }`,
      fragmentShader: `
      varying float glint;
      uniform float sunlight;
      void main(){
        vec2 d=abs(gl_PointCoord-.5);
        gl_FragColor=vec4(1.,.51,.112,glint*sunlight*(1.-smoothstep(0.,.61,d.x+d.y)));
      }`,
    }),
  )
  scene.add(motes)
  ticks.push((t) => {
    motes.material.uniforms.time.value = t
    motes.material.uniforms.sunlight.value = 1.16 - 0.8 * state.night
  })
}
