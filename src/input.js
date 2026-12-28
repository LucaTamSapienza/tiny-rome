export const $ = (id) => document.getElementById(id)
export function controls(action) {
  const keys = new Set(),
    stick = $('stick'),
    canvas = $('city')
  let finger,
    x = 0,
    y = 0,
    sx,
    sy,
    last = []
  const reset = () => {
    x = y = 0
    stick.hidden = true
    finger = null
    keys.clear()
  }
  addEventListener('blur', reset)
  addEventListener('hashchange', reset)
  $('board').addEventListener('close', reset)
  addEventListener('keydown', (e) => {
    if (location.hash === '#work' || $('board').open || e.metaKey || e.ctrlKey || e.altKey) return
    if (e.code === 'Space') e.preventDefault()
    if (document.body.classList.contains('opening')) return action(e.code)
    keys.add(e.code)
    if (!e.repeat) action(e.code)
  })
  addEventListener('keyup', (e) => {
    if (keys.delete(e.code) && e.code === 'KeyE') action('ReleaseE')
  })
  const use = $('use')
  let aiming = false
  use.onpointerdown = (e) => {
    aiming = !!action('PressAim')
    if (aiming) use.setPointerCapture(e.pointerId)
  }
  use.onpointerup = () => {
    if (aiming) action('ReleaseE')
  }
  use.onclick = (e) => {
    if (!aiming || e.detail === 0) action('KeyE')
    aiming = false
  }
  $('hornKey').onclick = () => action('KeyH')
  for (const [id, code] of [
    ['jump', 'Space'],
    ['wheelie', 'KeyQ'],
    ['liftKey', 'KeyQ'],
  ]) {
    const button = $(id)
    button.onpointerdown = (e) => {
      button.setPointerCapture(e.pointerId)
      keys.add(code)
      action(code)
    }
    button.onlostpointercapture = () => keys.delete(code)
  }
  canvas.onpointerdown = (e) => {
    if (finger != null || document.body.matches('.opening,.map,.finished')) return
    action('touch', e)
    finger = e.pointerId
    canvas.setPointerCapture(finger)
    sx = e.clientX
    sy = e.clientY
    stick.hidden = false
    stick.style.left = sx + 'px'
    stick.style.top = sy + 'px'
    stick.firstChild.style.transform = ''
  }
  canvas.onpointermove = (e) => {
    if (e.pointerId !== finger) return
    x = (e.clientX - sx) / 52
    y = (e.clientY - sy) / 52
    const l = Math.max(1, Math.hypot(x, y))
    x /= l
    y /= l
    stick.firstChild.style.transform = 'translate(' + x * 46 + 'px,' + y * 46 + 'px)'
  }
  canvas.onlostpointercapture = (e) => {
    if (e.pointerId === finger) {
      x = y = 0
      finger = null
      stick.hidden = true
    }
  }
  const key = (a, b) => keys.has(a) || keys.has(b)
  function read() {
    const pad = navigator.getGamepads?.()[0]
    let u = x + key('KeyD', 'ArrowRight') - key('KeyA', 'ArrowLeft')
    let v = y + key('KeyS', 'ArrowDown') - key('KeyW', 'ArrowUp')
    if (!pad) last = []
    if (pad) {
      if (Math.hypot(...pad.axes.slice(0, 2)) > 0.18) {
        u = pad.axes[0]
        v = pad.axes[1]
      }
      const names = [
        'Space',
        'KeyH',
        'KeyE',
        'KeyM',
        'KeyF',
        'KeyQ',
        'KeyR',
        null,
        null,
        'Enter',
        null,
        'KeyL',
        'ArrowUp',
        'ArrowDown',
        'ArrowLeft',
        'ArrowRight',
      ]
      names.forEach((name, i) => {
        const held = !!pad.buttons[i]?.pressed
        if (held && !last[i] && name) action(name)
        if (i === 2 && !held && last[i]) action('ReleaseE')
        last[i] = held
      })
    }
    const scale = Math.SQRT1_2 / Math.max(1, Math.hypot(u, v))
    const input = {
      x: (u + v) * scale,
      z: (v - u) * scale,
      fast: key('ShiftLeft', 'ShiftRight') || Math.hypot(x, y) > 0.93 || pad?.buttons[7]?.pressed,
      space: keys.has('Space') || last[0],
      wheelie: keys.has('KeyQ') || last[5],
    }
    $('moveKey').classList.toggle('pressed', !!(u || v))
    $('fastKey').classList.toggle('pressed', !!input.fast)
    $('spaceKey').classList.toggle('pressed', !!input.space)
    $('hornKey').classList.toggle('pressed', keys.has('KeyH') || !!last[1])
    $('liftKey').classList.toggle('pressed', !!input.wheelie)
    return input
  }
  return { read, reset }
}
