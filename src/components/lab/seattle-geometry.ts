import { sceneRandom } from "./bloom-garden.ts"
import { seattleBuildingPath } from "./seattle-scene.ts"
import type { SeattleBuilding, SeattleScene, SeattleWindow } from "./seattle-scene.ts"

export type SeattleMark = {
  d: string; fill: string; stroke: string; weight: number; opacity: number; sketch: boolean
}
type Palette = SeattleScene["atmosphere"]

function mark(d: string, stroke: string, fill = "none", weight = 1, opacity = 1, sketch = false): SeattleMark {
  return { d, stroke, fill, weight, opacity, sketch }
}

const box = (x: number, y: number, width: number, height: number) =>
  `M${x} ${y} h${width} v${height} h${-width} Z`

export function seattleWindowPath(window: SeattleWindow): string {
  const { x, y, width: w, height: h, arched } = window
  return arched
    ? `M${x} ${y + h} V${y + w / 2} Q${x} ${y} ${x + w / 2} ${y} Q${x + w} ${y} ${x + w} ${y + w / 2} V${y + h} Z`
    : box(x, y, w, h)
}

export function buildingArtwork(building: SeattleBuilding, palette: Palette, seed: number): SeattleMark[] {
  const { x, top: y, width: w, height: h, base, family, roofHeight: r } = building
  const random = sceneRandom(seed, `seattle-masonry-${building.id}`)
  const marks = [mark(seattleBuildingPath(building), palette.ink, building.color, 1.4, 1, true)]
  if (family === "glass") {
    marks.push(mark(box(x + w * 0.67, y + r + 2, w * 0.23, h - r - 3), "none", palette.paper, 0, 0.13))
    marks.push(mark(`M${x + 3} ${y + r} L${x + w * 0.74} ${y + 3} L${x + w - 3} ${y + 7}`, palette.trim, "none", 2.5))
    for (let column = 0; column <= building.columns; column++) {
      const ribX = x + 8 + column * (w - 16) / building.columns
      marks.push(mark(`M${ribX} ${y + r + 4} V${base - 5}`, palette.ink, "none", 0.7, 0.5))
    }
    for (let row = 0; row <= building.rows; row++) {
      marks.push(mark(`M${x + 3} ${y + r + 6 + row * 17} H${x + w - 3}`, palette.ink, "none", 0.7, 0.48))
    }
  } else {
    marks.push(mark(box(x - 2, y + r - 4, w + 4, 5), palette.ink, palette.trim, 0.8))
    marks.push(mark(`M${x + 3} ${y + r + 5} H${x + w - 3}`, palette.ink, "none", 1.1))
    if (family === "tower") {
      marks.push(mark(`M${x + w * 0.3} ${y + 7} L${x + w / 2} ${y} L${x + w * 0.7} ${y + 7} Z`, palette.ink, palette.foliage, 0.9))
      marks.push(mark(box(x + w * 0.43, y + 10, w * 0.14, 9), palette.ink, palette.window, 0.7))
      marks.push(mark(`M${x + w * 0.13 - 2} ${y + 19} H${x + w * 0.87 + 2} M${x + w * 0.3 - 2} ${y + 7} H${x + w * 0.7 + 2}`, palette.trim, "none", 2))
      marks.push(mark(`M${x + w / 2} ${y} v-13 m-3 4 h6`, palette.ink, "none", 0.8))
    }
    const mortar: string[] = []
    for (let i = 0; i < (building.layer === "street" ? 13 : 24); i++) {
      const brickX = x + 4 + random() * (w - 19)
      const brickY = y + r + 8 + random() * Math.max(1, h - r - 18)
      mortar.push(`M${brickX} ${brickY} h${5 + random() * 7} m-4 -4 v4`)
    }
    marks.push(mark(mortar.join(" "), palette.trim, "none", 0.7, 0.48))
    marks.push(mark(`M${x + 4} ${y + r + 6} V${base - 4} M${x + w - 4} ${y + r + 6} V${base - 4}`, palette.trim, "none", family === "tower" ? 3 : 1.5, 0.65))
  }

  for (const window of building.windows) {
    const { x: wx, y: wy, width: ww, height: wh } = window
    marks.push(mark(seattleWindowPath(window), palette.ink, window.lit ? palette.window : palette.ink, 0.65, window.lit ? 0.95 : 0.6))
    if (family === "glass") {
      if (!window.lit && random() > 0.6) marks.push(mark(`M${wx + 1} ${wy + wh - 1} L${wx + ww - 1} ${wy + 1} V${wy + 5} L${wx + 4} ${wy + wh - 1} Z`, "none", palette.paper, 0, 0.23))
    } else {
      marks.push(mark(`M${wx - 1.5} ${wy + wh + 1.5} h${ww + 3}`, palette.trim, "none", 2))
      marks.push(mark(`M${wx + ww / 2} ${wy + 2} V${wy + wh} M${wx} ${wy + wh * 0.55} h${ww}`, palette.trim, "none", 0.8, 0.75))
      if (window.arched) {
        marks.push(mark(`M${wx - 1.5} ${wy + ww / 2} Q${wx - 1.5} ${wy - 2} ${wx + ww / 2} ${wy - 2} Q${wx + ww + 1.5} ${wy - 2} ${wx + ww + 1.5} ${wy + ww / 2}`, palette.trim, "none", 1.8))
      }
    }
  }

  if (building.fireEscape) {
    const fx = x + w * 0.62
    const fy = y + r + 23
    for (let floor = 0; floor < Math.min(4, building.rows - 1); floor++) {
      const ey = fy + floor * 22
      marks.push(mark(`M${fx - 5} ${ey} h22 v-5 h-22 Z M${fx - 3} ${ey + 1} l15 21 m-11 -17 l5 -3 m-2 7 l5 -3 m-2 7 l5 -3`, palette.ink, "none", 0.8, 0.8))
    }
  }
  if (building.roofEquipment) {
    marks.push(mark(box(x + w * 0.66, y - 8, w * 0.18, 8), palette.ink, palette.trim, 0.9))
    marks.push(mark(`M${x + w * 0.7} ${y - 6} h${w * 0.1} m${-w * 0.1} 3 h${w * 0.1}`, palette.ink, "none", 0.6))
    if (building.layer === "city") marks.push(mark(`M${x + w * 0.29} ${y + (family === "glass" ? r * 0.7 : 0)} v-12 m-4 4 h8`, palette.ink, "none", 0.9))
  }
  if (building.shop) {
    const signY = base - 38
    marks.push(mark(box(x + 4, signY, w - 8, 11), palette.ink, palette.trim, 0.8))
    marks.push(mark(box(x + 5, base - 25, w * 0.56, 23), palette.ink, palette.ink, 0.8))
    marks.push(mark(box(x + w * 0.67, base - 25, w * 0.24, 25), palette.ink, palette.trim, 0.8))
    marks.push(mark(box(x + w * 0.7, base - 22, w * 0.18, 13), palette.ink, palette.window, 0.6, 0.9))
    marks.push(mark(`M${x + w * 0.4} ${base - 24} v21 M${x + 8} ${base - 7} h${w * 0.47}`, palette.trim, "none", 1))
    marks.push(mark(`M${x + 10} ${base - 21} l10 3 m3 0 l9 3 m-15 7 l7 -9`, palette.window, "none", 1.2, 0.7))
    if (building.awning) {
      const ay = base - 26
      const aw = w * 0.61
      const stripWidth = aw / 7
      marks.push(mark(`M${x + 2} ${ay} h${aw} l3 9 H${x - 1} Z`, palette.ink, palette.foliage, 0.8))
      for (let i = 0; i < 7; i += 2) {
        const sx = x + 2 + i * stripWidth
        marks.push(mark(`M${sx} ${ay} h${stripWidth} l1 9 h${-stripWidth - 1} Z`, "none", palette.trim, 0, 0.9))
      }
      marks.push(mark(`M${x - 1} ${ay + 9} q${stripWidth / 2} 4 ${stripWidth} 0 q${stripWidth / 2} 4 ${stripWidth} 0 q${stripWidth / 2} 4 ${stripWidth} 0 q${stripWidth / 2} 4 ${stripWidth} 0 q${stripWidth / 2} 4 ${stripWidth} 0 q${stripWidth / 2} 4 ${stripWidth} 0 q${stripWidth / 2} 4 ${stripWidth} 0`, palette.ink, "none", 0.8))
    }
    marks.push(mark(`M${x + w * 0.64} ${base + 1} h${w * 0.31} m${-w * 0.35} 3 h${w * 0.39}`, palette.ink, "none", 1.2))
  }
  // A few short hatch patches suggest print texture, not cast shadows or 3D faces.
  const hatch = Array.from({ length: 6 }, (_, i) => `M${x + 3 + i * 2.4} ${base - 4} l4 -7`).join(" ")
  marks.push(mark(hatch, palette.ink, "none", 0.65, 0.45))
  return marks
}

export function postcardNeedle(palette: Palette): SeattleMark[] {
  return [
    mark("M-1 87 L-2 111 L0 127 M-5 121 Q0 117 5 121 M-10 131 Q0 121 12 131", palette.ink, "none", 1.6, 1, true),
    mark("M-27 137 Q-1 113 29 137 L39 145 H-41 Z", palette.ink, palette.trim, 1.3, 1, true),
    mark("M-65 147 Q-2 126 65 147 Q39 156 0 157 Q-38 156 -65 147 Z", palette.ink, palette.accent, 1.8, 1, true),
    mark("M-53 154 Q0 168 53 154 L45 172 Q0 185 -45 172 Z", palette.ink, palette.ink, 1.1),
    ...Array.from({ length: 11 }, (_, i) => {
      const x = -43 + i * 8
      const y = 160 + (1 - (x / 48) ** 2) * 6
      return mark(`M${x} ${y} l5 0 l-1 8 l-4 0 Z`, "none", palette.window, 0, 0.8)
    }),
    mark("M-47 172 Q0 188 47 172 L39 179 Q0 192 -39 179 Z", palette.ink, palette.trim, 1.1, 1, true),
    mark("M-39 180 C-24 221 -15 251 -13 281 C-11 323 -24 354 -42 380 L-33 380 C-12 348 -4 315 -5 282 C-7 247 -17 212 -30 181 Z", palette.ink, palette.trim, 1.2, 1, true),
    mark("M39 180 C24 221 15 251 13 281 C11 323 24 354 42 380 L33 380 C12 348 4 315 5 282 C7 247 17 212 30 181 Z", palette.ink, palette.trim, 1.2, 1, true),
    mark("M-3 184 H3 L4 381 H-4 Z", palette.ink, palette.trim, 1.1, 1, true),
    mark("M-18 253 Q0 258 18 253 M-13 278 Q0 282 13 278 M-18 329 Q0 324 18 329 M-30 356 H30", palette.ink, "none", 0.9),
    mark("M-16 256 L0 276 L16 256 M-15 325 L0 307 L15 325", palette.ink, "none", 0.8, 0.7),
    mark("M-43 381 Q0 387 44 381 M-34 389 H34", palette.ink, "none", 1.6, 1, true),
    mark("M-36 148 Q0 139 40 148 M-23 139 l3 -6 M-18 138 l3 -6 M-13 137 l3 -6 M-8 136 l3 -6", palette.trim, "none", 0.9, 0.7),
    mark("M-30 366 l7 -12 m-3 15 l8 -15 M25 357 l7 12 m-2 -20 l9 16", palette.ink, "none", 0.7, 0.55),
  ]
}

export function streetArtwork(scene: SeattleScene): SeattleMark[] {
  const p = scene.atmosphere
  const marks: SeattleMark[] = [
    mark("M48 397 Q189 390 306 397 T671 395 M59 407 Q169 402 245 408 M467 407 Q579 402 655 407", p.ink, "none", 1, 0.55, true),
    mark("M353 405 q21 -3 39 0 m-29 4 q18 -2 39 0 M97 399 h27 M531 403 h38", p.rain, "none", 1.5, 0.5),
  ]
  for (const tree of scene.trees) {
    const { x, y, size: s, lean } = tree
    marks.push(mark(`M${x} ${y} Q${x - 2} ${y - s * 0.6} ${x + lean} ${y - s * 1.1} M${x} ${y - s * 0.55} l${-s * 0.23} ${-s * 0.27} M${x} ${y - s * 0.7} l${s * 0.24} ${-s * 0.27}`, p.ink, "none", 2, 1, true))
    const leaves = sceneRandom(scene.seed, `seattle-tree-${x}`)
    for (let i = 0; i < 13; i++) {
      const angle = leaves() * Math.PI * 2
      const radius = Math.sqrt(leaves()) * s * 0.45
      const cx = x + lean + Math.cos(angle) * radius
      const cy = y - s * 0.95 + Math.sin(angle) * radius * 0.7
      const r = 6 + leaves() * 6
      marks.push(mark(`M${cx - r} ${cy} Q${cx - r - 3} ${cy - r} ${cx} ${cy - r} Q${cx + r + 4} ${cy - r} ${cx + r} ${cy} Q${cx + r} ${cy + r} ${cx} ${cy + r * 0.7} Q${cx - r - 3} ${cy + r} ${cx - r} ${cy} Z`, p.ink, i % 4 === 0 ? p.buildings[3] : p.foliage, 0.65, 1, true))
    }
    marks.push(mark(`M${x - 7} ${y + 1} h14 m-11 3 h8`, p.ink, "none", 0.8))
  }
  const { x, y, umbrella: u, direction } = scene.pedestrian
  marks.push(mark(`M${x - 2} ${y - 17} q2 -5 5 0 l2 10 h-9 Z`, p.ink, p.accent, 0.8))
  marks.push(mark(`M${x} ${y - 7} l${-3 * direction} 7 M${x + 3} ${y - 7} l${4 * direction} 7 M${x + 4} ${y - 14} l5 -5`, p.ink, "none", 1.2))
  marks.push(mark(`M${x + 1} ${y - 21} a2.7 2.7 0 1 0 .1 0`, p.ink, p.trim, 1))
  marks.push(mark(`M${x - u + 5} ${y - 25} Q${x + 5} ${y - 44} ${x + u + 5} ${y - 25} q${-u / 2} -4 ${-u} 0 q${-u / 2} -4 ${-u} 0 Z`, p.ink, p.accent, 1, 1, true))
  marks.push(mark(`M${x + 5} ${y - 39} V${y - 14} q0 4 -3 2 M${x + 5} ${y - 39} q${-u * 0.55} 4 ${-u * 0.55} 13 M${x + 5} ${y - 39} q${u * 0.55} 4 ${u * 0.55} 13`, p.ink, "none", 0.65))
  // One lamp and a tiny bicycle sit in the two deliberate breaks in the shopfronts.
  marks.push(mark("M273 394 V347 q0 -6 -7 -6 h-6 M256 344 h14 l-3 8 h-8 Z", p.ink, "none", 1.4, 1, true))
  marks.push(mark("M259 345 h9 l-2 5 h-5 Z", "none", p.window))
  marks.push(mark("M345 396 a5 5 0 1 0 .1 0 M365 396 a5 5 0 1 0 .1 0 M345 396 l7 -9 l5 9 Z M352 387 h9 l4 9 M360 385 l3 -1 M350 385 h5", p.ink, "none", 0.8))
  return marks
}
