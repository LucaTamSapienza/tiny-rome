import { box, ball, tube, group, span, pi } from './toys.js'
import { scene, bake, glow, shade, ticks, state } from './set.js'

const pine = '#533041',
  maple = '#a8513c',
  brass = '#ef9d4c',
  milk = '#ffdbac',
  petrol = '#277578'
const bindings = ['#d95536', '#ffbc4c', '#348c8b', '#863853', '#574562', '#f7cb8f']

function sunset(parent) {
  const w = group(parent, -134, 13, -107)
  const sky = ['#ffb237', '#ffc651', '#ffac48', '#ff8a4c', '#f87161', '#da5565', '#b84569', '#94396d']
  for (const [i, c] of sky.entries()) box(w, '!' + c, 0, 8 + 16 * i, -5, 144, 16.3, 1)
  for (const [x, y, length] of [
    [-45, 49, 26],
    [28, 68, 46],
    [55, 42, 37],
    [-27, 86, 37],
    [-19, 53, 19],
  ]) {
    box(w, '!#ffb66d', x, y, -3.6, length, 2, 1, true)
    box(w, '!#ffa764', x + 6, y - 4, -3.6, length * 0.68, 1.1, 1, true)
  }
  ball(w, '!#fffac3', -26, 40, -2.5, 15, 15, 1, true)
  glow(w, -26, 40, 1.9, 103, '#ffb149', 0.96)
  for (let i = 0; i < 22; i++) {
    const h = 12 + 8 * Math.sin(i * 15) + 3 * Math.cos(i)
    box(w, '!#ae4957', -69 + i * 6.6, h / 2, -1, 7, h, 1)
    if (i % 4 === 0) box(w, '!#923454', -67 + i * 6.6, h / 2, 0, 1.5, h + 9, 1)
  }
  const silhouette = '!#783856'
  box(w, silhouette, 23, 14, 1, 24, 28, 2)
  ball(w, silhouette, 23, 27, 1, 12, 16, 2, true)
  box(w, silhouette, 23, 43, 1, 4, 9, 2)
  box(w, silhouette, 23, 48, 1, 0.86, 7, 2)
  for (const x of [-4, 3, 44, 52]) {
    box(w, silhouette, x, 12, 1, 1.6, 20, 1)
    ball(w, silhouette, x, 22, 1, 6, 2.7, 1)
  }
  for (const x of [-73, 0, 73]) box(w, pine, x, 63, 4, 3.8, 130, 6)
  for (const y of [0, 96, 128]) box(w, pine, 0, y, 4, 149, 4, 6)
  box(w, maple, 0, -2, 7, 172, 5, 21, true)
  span(w, brass, [-97, 137, 8], [97, 137, 8], 1.45)
  for (const side of [-1, 1]) {
    ball(w, brass, side * 97, 137, 8, 3.2)
    for (let i = 0; i < 5; i++) {
      const x = side * (59 + i * 6)
      const fabric = i % 2 ? '#bb5250' : '#e7694d'
      const drape = box(w, fabric, x, 70, 10 + (i % 2) * 4, 11, 132, 7, true)
      drape.rotation.z = side * (5 - i) * 0.024
      box(w, fabric, side * (63 + i * 6), -10, 13, 10, 39, 7, true).rotation.z = side * (i - 3) * 0.039
      tube(w, brass, x, 137, 8, 1.96, 2)
    }
    box(w, brass, side * 76, 9, 16, 26, 4, 8, true)
  }
}

function plant(parent, x, y, z, size) {
  const g = group(parent, x, y, z)
  g.scale.setScalar(size)
  tube(g, '#d55033', 0, 6, 0, 7.5, 12, 1.3, 10)
  tube(g, '#ff9855', 0, 12, 0, 10.3, 3, 1, 10)
  for (let i = 0; i < 14; i++) {
    const q = group(g)
    q.rotation.y = 2.4 * i
    const leaf = ball(
      q,
      ['#60a042', '#789b36', '#307660'][i % 3],
      7,
      17 + 10 * Math.sin(i * 4.25) ** 2,
      0,
      6,
      12,
      3,
    )
    leaf.rotation.z = -0.2 - 0.8 * Math.sin(i) ** 2
  }
  for (let j = 0; j < 3; j++)
    for (let i = 0; i < 6 + j; i++)
      ball(
        g,
        i % 2 ? '#80a133' : '#527c43',
        8 * (j - 1) + Math.sin(i * 3) * 3,
        12 - i * 4,
        9 + i * 0.87,
        4,
        4,
        3,
      )
}

function library(r) {
  const g = group(r, 181, 0, -82)
  box(g, '#49243d', 0, 15, -18, 116, 253, 5)
  for (const x of [-57, 0, 57]) box(g, maple, x, 15, 0, 5, 253, 37)
  for (let j = 0; j < 7; j++) {
    const y = -104 + j * 40
    box(g, '#c3714e', 0, y, 0, 121, 5, 41, true)
    for (const s of [-1, 1]) {
      if ((j === 3 && s === -1) || (j === 5 && s === 1)) {
        const pile = group(g, s * 29, y + 2.6, 4)
        for (let i = 0; i < 4; i++) {
          const book = group(pile, Math.sin(i) * 3, i * 6, 0)
          book.rotation.y = 0.16 * Math.sin(i * 7.52)
          box(book, bindings[i], 0, 3, 0, 39, 6, 25, true)
          box(book, milk, 0, 3, 1, 38, 4, 24)
        }
        continue
      }
      const gap = (j === 4 && s === 1) || (j === 5 && s === -1)
      if (gap) {
        plant(g, s * 28, y + 3, 7, 0.86)
        continue
      }
      for (let i = 0; i < 7; i++) {
        const h = 22 + 10 * Math.sin(i * 9.91 + j * 2) ** 2
        const novel = group(g, s * 28 - 20 + i * 6.6, y + 2.42, 3 + Math.sin(j + i) * 2)
        box(novel, bindings[(i + j * 3 + (s + 1) * 2) % 6], 0, h / 2, 0, 6.42, h, 23, true)
        for (const y of [6, h - 4]) box(novel, i % 2 ? milk : brass, 0, y, 11.55, 5, 1.38, 0.36)
        if (i === 6) novel.rotation.z = -0.132
      }
    }
  }
  plant(g, 16, 139, 3, 1.5)
  for (const [x, y, h] of [
    [15, 113, 53],
    [63, 124, 39],
    [94, 109, 38],
  ]) {
    const art = group(r, x, y, -109)
    art.rotation.z = x === 63 ? -0.051 : 0.018
    box(art, pine, 0, 0, 0, h * 0.8, h, 3)
    box(art, milk, 0, 0, 2, h * 0.74, h * 0.94, 1)
    box(art, x === 15 ? petrol : '#cb4535', 0, 0, 3, h * 0.63, h * 0.77, 1)
    ball(art, brass, -h * 0.09, h * 0.08, 4, h * 0.154, h * 0.154, 1, true)
    for (let i = -1; i <= 1; i++)
      ball(art, i === 0 ? pine : '#72344c', i * h * 0.15, -h * 0.17, 5, h * 0.14, h * (i + 3) * 0.039, 1)
  }
}

function bed(r) {
  const b = group(r, -216, -108, 47)
  box(b, pine, 0, 22, 0, 132, 24, 290, true)
  box(b, '#9b493b', 0, 56, -144, 140, 109, 9, true)
  for (let i = -2; i < 3; i++) box(b, '#c85b40', i * 25, 71, -138, 23, 68, 5, true)
  box(b, milk, 0, 44, 0, 132, 27, 286, true)
  for (const s of [-1, 1]) {
    const pillow = box(b, s > 0 ? '#ffe9c2' : '#ffa95a', s * 28, 68, -111, 57, 23, 44, true)
    pillow.rotation.x = 0.36
    pillow.rotation.y = s * 0.091
  }
  box(b, petrol, 0, 52, 30, 138, 33, 236, true)
  for (let i = 0; i < 8; i++) {
    const z = -70 + i * 27
    for (const offset of [0, 5]) {
      box(b, '#66b4a1', 0, 68.55, z + offset, 132, 0.63, 2.1)
      box(b, '#66b4a1', 68.9, 52, z + offset, 0.6, 23, 2.1)
    }
  }
  box(b, '#e57246', 0, 67, -74, 140, 12, 37, true).rotation.y = -0.023
  box(b, '#ffba70', 0, 74, -69, 130, 1.1, 3)
  for (const x of [-55, 55]) for (const z of [-128, 128]) box(b, pine, x, 9, z, 10, 18, 10)
  const side = group(r, -315, -108, -70)
  box(side, maple, 0, 34, 0, 55, 68, 56, true)
  for (const y of [21, 50]) {
    box(side, brass, 0, y, 28, 50, 25, 2, true)
    ball(side, pine, 0, y, 31, 3)
  }
  tube(side, pine, 0, 85, 0, 2.5, 36)
  tube(side, '!#ffad4b', 0, 109, 0, 19, 23, 0.6, 16)
  glow(side, 0, 102, 17, 99)
}

function studio(r) {
  const drawers = group(r, 94, -108, 8)
  box(drawers, maple, 0, 54, 0, 55, 98, 118, true)
  for (const h of [26, 54, 82]) {
    box(drawers, '#db7446', 0, h, 59, 48, 26, 3, true)
    box(drawers, pine, 0, h + 4, 62, 15, 3, 4, true)
  }
  for (const z of [-59, 56]) box(r, maple, -114, -56, z, 11, 103, 10, true)
  box(r, maple, 0, -11, 65, 241, 13, 6)
  box(r, pine, 0, -5, 0, 252, 4, 142, true)
  const chair = group(r, 77, -108, 124)
  chair.rotation.y = 0.59
  tube(chair, pine, 0, 29, 0, 5, 43)
  for (let i = 0; i < 5; i++) {
    const g = group(chair)
    g.rotation.y = (i * 2 * pi) / 5
    span(g, pine, [0, 15, 0], [0, 6, 40], 4)
    ball(g, pine, 0, 5, 40, 5)
  }
  box(chair, '#193d4a', 0, 52, 0, 74, 14, 64, true)
  box(chair, '#255461', 0, 89, 29, 74, 70, 15, true).rotation.x = 0.12
  for (const x of [-34, 34]) {
    box(chair, pine, x, 65, 1, 5, 30, 5)
    box(chair, pine, x, 79, 1, 8, 7, 36, true)
  }
  for (const y of [70, 84, 98]) box(chair, '#316970', 0, y, 37 + (y - 89) * 0.12, 59, 5, 2, true)
}

export function bedroom() {
  const r = group(scene)
  box(r, '#a94e45', 0, 143, -119, 1540, 852, 9).castShadow = false
  box(r, '#693349', 0, -69, -113, 1510, 88, 5).castShadow = false
  box(r, '#d78b54', 0, -24, -110, 1510, 5, 8).castShadow = false
  box(r, pine, 0, -113, 236, 1630, 8, 712).castShadow = false
  for (let i = 0; i < 54; i++) box(r, i % 3 ? '#ac5842' : '#b96244', 0, -109, 22 * i - 99, 1500, 2, 21.5)
  for (let i = 0; i < 5; i++)
    box(
      r,
      [petrol, brass, '#892e40', milk, '#bf4839'][i],
      0,
      -107 + i * 0.2,
      160,
      301 - i * 15,
      0.8,
      191 - i * 15,
      true,
    )
  sunset(r)
  bed(r)
  studio(r)
  library(r)
  plant(r, 114, 0, -56, 1.28)
  // The desk lamp leaves a pool of warm light on the plaster.
  glow(r, 80, 40, -87, 165, '#ff9944', 0.44)
  glow(r, -202, 53, -67, 162, '#ff652a', 0.35)
  for (let j = 0; j < 22; j++) {
    const x = -300 + j * 28,
      y = 173 - 28 * Math.sin((j * pi) / 10) ** 2
    if (j) span(r, pine, [x - 28, 173 - 28 * Math.sin(((j - 1) * pi) / 10) ** 2, -93], [x, y, -93], 0.94)
    ball(r, '!#fff699', x, y - 3, -93, 2.4)
    glow(r, x, y - 3, -88, 27, '#ff912a', 0.72)
  }
  bake(r, 180)
  shade(r, 0, 20, 423, 273, -106)
  ticks.push(() => {
    r.visible = state.intro < 1 || !!state.ending || state.map
  })
}
