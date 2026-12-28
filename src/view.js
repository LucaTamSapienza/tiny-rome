import { spanRequired } from './framing.js'
import { T, ease, mix, pi } from './toys.js'
import { camera, scene, state } from './set.js'
import { $ } from './input.js'
export function view() {
  const renderer = new T.WebGLRenderer({
    canvas: $('city'),
    alpha: false,
    powerPreference: 'high-performance',
  })
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = T.PCFShadowMap
  const sun = new T.DirectionalLight('#ffdcad', 3.65),
    sky = new T.HemisphereLight('#d1a6ff', '#ff997b', 1.72)
  sun.castShadow = true
  const small = matchMedia('(pointer:coarse)').matches || innerWidth < 600
  const target = new T.WebGLRenderTarget(1, 1, { samples: small ? 0 : 4, stencilBuffer: true })
  sun.shadow.mapSize.setScalar(small ? 1024 : 2048)
  sun.shadow.normalBias = 0.027
  sun.shadow.bias = -0.00018
  scene.add(sun, sun.target, sky)
  scene.background = new T.Color('#d66259')
  scene.fog = new T.Fog('#f7937a', 30, 95)
  const post = new T.Scene(),
    ortho = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1)
  const uniforms = { tex: { value: target.texture }, size: { value: new T.Vector2() } }
  const material = new T.ShaderMaterial({
    uniforms,
    depthTest: false,
    depthWrite: false,
    vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',
    fragmentShader: `
 uniform sampler2D tex;uniform vec2 size;varying vec2 v;
 void main(){
  float blur=smoothstep(.285,.55,abs(v.y-.51));
  vec4 sampleColor=texture2D(tex,v);
  vec3 c=sampleColor.rgb;
  if(sampleColor.a<.99){
    // Print a hairline and translucent diagonal hatching only where the
    // rider is behind something. The roof tiles stay visible through it.
    vec2 h=size*vec2(1.45,0.);
    float edge=max(max(texture2D(tex,v+h).a,texture2D(tex,v-h).a),
                   max(texture2D(tex,v+h.yx).a,texture2D(tex,v-h.yx).a));
    float stripe=sin((gl_FragCoord.x+gl_FragCoord.y)*.86);
    vec3 gold=vec3(1.,.79,.16);
    float ink=max(edge*.96,.08+.26*smoothstep(-.05,.72,stripe));
    c=mix(c,gold,ink*(1.-sampleColor.a));
  }
  if(blur>.01){
    vec2 d=blur*size;
    for(int i=1;i<13;i++){
      float a=float(i)*2.39996;
      c+=texture2D(tex,v+vec2(cos(a),sin(a))*sqrt(float(i))*d).rgb;
    }
    c/=13.;
  }
  c*=1.08-.35*dot(v-.5,v-.5);
  c=mix(c,vec3(1.,.52,.18),max(0.,max(c.r,c.g)-.9)*.04);
  gl_FragColor=vec4(c,1.);
  #include <colorspace_fragment>
 }`,
  })
  post.add(new T.Mesh(new T.PlaneGeometry(2, 2), material))
  function resize() {
    camera.aspect = innerWidth / innerHeight
    const scale = Math.min(
      devicePixelRatio,
      Math.sqrt((small ? 687000 : 1950000) / (innerWidth * innerHeight)),
    )
    renderer.setPixelRatio(scale)
    renderer.setSize(innerWidth, innerHeight, false)
    const { width: w, height: h } = renderer.domElement
    target.setSize(w, h)
    uniforms.size.value.set(1.34 / w, 1.34 / h)
  }
  resize()
  addEventListener('resize', resize)
  const focus = new T.Vector3(),
    offset = new T.Vector3(),
    direction = new T.Vector3(-39, 43, 12)
  let width = 18,
    lift = 0,
    leadX = 0,
    leadZ = 0,
    elevationY = 0,
    portraitTilt = 0,
    spread = 0
  return function draw(dt, p) {
    const speed = p.speed,
      aspect = camera.aspect
    const atlas = state.atlas,
      map = atlas.blend
    const cinema = state.ending ? ease(state.ending / 1.2) : 1 - ease((state.intro - 0.534) / 0.466)
    const wide = Math.max(cinema, map)
    state.room.visible = wide > 0
    const horizontal = Math.max(1, aspect / 1.76)
    const shot = state.ball.watching ? state.ball.target : null
    const range = shot ? Math.hypot(p.x - shot.x, p.z - shot.z) : 0
    const meeting = !shot && state.conversation
    const indoors = state.office || state.classroom
    const goal =
      Math.max(
        (shot
          ? Math.max(13.7, (range * 1.52) / Math.min(1, Math.max(0.68, aspect)))
          : meeting
            ? 10.64 + 10 * ease(speed / 5)
            : indoors
              ? 21
              : 18) +
          12 * p.seat +
          Math.max(0, speed - 10) * 1.5,
        state.catView || 0,
        p.launch ? 74 : 0,
        state.arena ? 27 : 0,
        state.campus ? 36 : 0,
        state.shop ? 23 : 0,
      ) * horizontal
    const damping = 1 - Math.exp(-dt * 8)
    spread = mix(spread || goal, goal, damping)
    width = mix(width, spread, damping)
    const k = 1 - Math.exp(-dt * 8)
    const subject = shot || meeting || p
    const share = shot ? 0.48 : 0.4 * ease(1 - speed / 4)
    const lookAhead = shot ? 0.22 : 0.675
    leadX = mix(leadX, (subject.x - p.x) * share + p.vx * lookAhead, k)
    leadZ = mix(leadZ, (subject.z - p.z) * share + p.vz * lookAhead, k)
    // At rest by the paws, leave room for the face above the street.
    const watch =
      state.feline.z < -32
        ? ease((state.catView - 25) / 19) * ease(1 - p.y / 12) * (1 - state.feline.rise)
        : 0
    const targetLift = Math.max(
      shot ? 0.724 + range * 0.099 : meeting ? 0.32 : 0,
      state.campus ? 3.76 : state.shop ? 1.73 : 0,
      watch * (aspect < 0.8 ? 4.7 : 11.2),
    )
    lift = mix(lift, targetLift, 1 - Math.exp(-dt * 7))
    const rider = state.follow || p
    elevationY = mix(elevationY, rider.y, 1 - Math.exp(-dt * (p.launch ? 14 : 8)))
    const focalY = elevationY * (p.launch ? 0.78 : 0.61) + 0.83 + lift * ease(1 - speed / 9)
    const needed = spanRequired(
      p.vx,
      p.vz,
      leadX + rider.x - p.x,
      leadZ + rider.z - p.z,
      aspect,
      focalY - (p.floor || 0),
    )
    focus.set(rider.x + leadX, focalY, rider.z + leadZ).multiplyScalar(1 - cinema ** 1.65)
    // Come in from the foot of the bed, find the paw, then follow the parts down.
    const arrival = ease((state.intro - 0.038) / 0.226)
    const close = arrival * (1 - ease((state.intro - 0.309) / 0.228))
    const portrait = aspect < 0.8
    focus.y += cinema * (state.ending ? 1 : 14 + close * 11)
    focus.x -= cinema * (close * 71 + (1 - arrival) * (portrait ? 60 : 20))
    focus.z -= cinema * close * 28
    if (map) {
      const pan = map ** 1.95
      focus.set(mix(focus.x, atlas.x, pan), focus.y * (1 - map), mix(focus.z, atlas.z, pan))
    }
    // Round the transition to the safety limit on a tight bend.
    const delta = Math.max(0, 3 - Math.abs(width - needed))
    const framed = Math.max(width, needed) + (delta * delta) / 12
    width = Math.max(width, needed)
    const street = Math.max(needed, framed * Math.min(1, Math.max(0.68, aspect)))
    const desk = Math.max(portrait ? 298 : 334, 212 * aspect)
    const room = Math.max(portrait ? 407 : 526, 294 * aspect)
    const stage = mix(mix(room, desk, arrival), Math.max(portrait ? 105 : 164, 103 * aspect), close)
    const w = street * Math.pow((map ? atlas.span : stage) / street, wide)
    portraitTilt = mix(portraitTilt, meeting ? 0.14 * ease(1 - speed / 4) : 0, damping)
    const elevation = mix(
      0.746 - portraitTilt,
      map ? pi / 2 - 0.0001 : 0.637 - 0.216 * (1 - arrival) - 0.165 * close,
      wide,
    )
    const distance = w / (2 * Math.tan((13 * pi) / 180) * aspect)
    const yaw = mix(pi / 4, map ? atlas.yaw : 0.24 - 0.33 * (1 - arrival) - 0.15 * close, wide)
    offset.set(
      Math.sin(yaw) * Math.cos(elevation),
      Math.sin(elevation),
      Math.cos(yaw) * Math.cos(elevation),
    )
    camera.position.copy(focus).addScaledVector(offset, distance)
    camera.far = distance + 370
    camera.near = Math.max(0.16, distance * 0.15)
    camera.lookAt(focus)
    camera.updateProjectionMatrix()
    scene.fog.near = distance + 5
    scene.fog.far = distance + mix(55, 550, wide)
    // The light and the model are stationary while inspecting the desk.
    // Keep its shadow map until the descent has brought us back to street scale.
    const overhead = map > 0.61 && w > 100
    renderer.shadowMap.needsUpdate = !overhead || renderer.shadowMap.autoUpdate
    renderer.shadowMap.autoUpdate = !overhead
    const extent = overhead ? 158 : Math.max(18, Math.min(292, w * 0.79))
    Object.assign(sun.shadow.camera, {
      left: -extent,
      right: extent,
      top: extent,
      bottom: -extent,
      near: 1,
      far: overhead ? 622 : 152 + 635 * wide,
    })
    sun.shadow.camera.updateProjectionMatrix()
    if (overhead) sun.target.position.setScalar(0)
    else sun.target.position.copy(focus)
    sun.position.copy(sun.target.position).addScaledVector(direction, overhead ? 5 : 1 + wide * 5)
    const n = state.night
    sun.color.set('#ffd2a3').lerp(new T.Color('#b897ff'), n)
    sky.color.set('#b3a5ff').lerp(new T.Color('#8c71d8'), n)
    sky.intensity = 1.69 - 0.14 * n
    sun.intensity = 3.55 - 1.04 * n
    scene.fog.color.set('#ffa77f').lerp(new T.Color('#612570'), n)
    scene.background.copy(scene.fog.color)
    scene.background.lerp(new T.Color('#a74848'), cinema)
    renderer.setRenderTarget(target)
    renderer.render(scene, camera)
    renderer.setRenderTarget(null)
    renderer.render(post, ortho)
  }
}
