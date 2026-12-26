// Enclose both the rider and the point 1.5 seconds along the current velocity.
// A perspective frustum is shallower on the near side of a tilted ground plane.
export function spanRequired(vx, vz, leadX, leadZ, aspect, height = 0.83) {
  const s = Math.sin(0.746),
    c = Math.cos(0.746),
    tan = Math.tan((13 * Math.PI) / 180)
  let w = 0
  for (const time of [0, 1.5]) {
    const x = vx * time - leadX,
      z = vz * time - leadZ
    const side = Math.abs(x - z) * Math.SQRT1_2,
      forward = (x + z) * Math.SQRT1_2
    const depth = forward * c - height * s
    w = Math.max(
      w,
      2 * (Math.max(side, aspect * Math.abs(forward * s + height * c)) / 0.94 + tan * aspect * depth),
    )
  }
  return w
}
