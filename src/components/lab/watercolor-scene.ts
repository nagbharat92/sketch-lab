import { sceneRandom, type Point } from "./bloom-math.ts"

export const WATERCOLOR_SIZE = { width: 960, height: 640 } as const
export const MAX_WATERCOLOR_DABS = 10
export const WATERCOLOR_STUDIES = ["Petal party", "Colour puddles", "Leaf play"] as const
export type WatercolorStudy = typeof WATERCOLOR_STUDIES[number]
export type WatercolorDab = Point & { id: number }
export type PigmentRole = "petal" | "alternate" | "leaf" | "sun"
export type WashShape = {
  id: string
  points: Point[]
  role: PigmentRole
  strength: number
  outline: boolean
}
export type WatercolorScene = { seed: number; shapes: WashShape[]; ink: string[] }

export const WATERCOLOR_PALETTES = [
  { name: "Peach fizz", petal: "#cf5576", alternate: "#e88c59", leaf: "#578d75", sun: "#e4ad3d" },
  { name: "Meadow", petal: "#c65f88", alternate: "#9881b2", leaf: "#68944c", sun: "#d6a32f" },
  { name: "Blue hour", petal: "#557fbc", alternate: "#8c72a8", leaf: "#438b8a", sun: "#d79b58" },
] as const

function validateSeed(seed: number) {
  if (!Number.isSafeInteger(seed) || seed < 1) throw new RangeError("Watercolor seed must be a positive safe integer")
}

function oval(cx: number, cy: number, rx: number, ry: number, angle: number, random: () => number): Point[] {
  return Array.from({ length: 14 }, (_, i) => {
    const t = i / 14 * Math.PI * 2
    const wobble = 0.93 + random() * 0.14
    const x = Math.cos(t) * rx * wobble, y = Math.sin(t) * ry * wobble
    return { x: cx + x * Math.cos(angle) - y * Math.sin(angle), y: cy + x * Math.sin(angle) + y * Math.cos(angle) }
  })
}

function leaf(start: Point, end: Point, width: number): Point[] {
  const dx = end.x - start.x, dy = end.y - start.y, length = Math.hypot(dx, dy)
  const side = { x: -dy / length, y: dx / length }
  const point = (t: number, sign: number) => ({
    x: start.x + dx * t + side.x * Math.sin(Math.PI * t) * width * sign,
    y: start.y + dy * t + side.y * Math.sin(Math.PI * t) * width * sign,
  })
  return [start, ...Array.from({ length: 5 }, (_, i) => point((i + 1) / 6, 1)), end,
    ...Array.from({ length: 5 }, (_, i) => point((5 - i) / 6, -0.8))]
}

export function watercolorOutline(points: readonly Point[], closed = true) {
  if (points.length < 3) throw new RangeError("A wash needs at least three points")
  const mid = (a: Point, b: Point) => `${((a.x + b.x) / 2).toFixed(2)} ${((a.y + b.y) / 2).toFixed(2)}`
  const start = closed ? mid(points[points.length - 1], points[0]) : `${points[0].x.toFixed(2)} ${points[0].y.toFixed(2)}`
  const count = closed ? points.length : Math.ceil(points.length / 2)
  return `M${start} ` +
    points.slice(0, count).map((p, i) => `Q${p.x.toFixed(2)} ${p.y.toFixed(2)} ${mid(p, points[(i + 1) % points.length])}`).join(" ") +
    (closed ? " Z" : "")
}

export function generateWatercolorScene(seed: number, study: WatercolorStudy, dabs: readonly WatercolorDab[] = []): WatercolorScene {
  validateSeed(seed)
  if (!WATERCOLOR_STUDIES.includes(study)) throw new RangeError("Unknown watercolor study")
  if (dabs.length > MAX_WATERCOLOR_DABS || new Set(dabs.map(({ id }) => id)).size !== dabs.length ||
    dabs.some(({ x, y, id }) => !Number.isSafeInteger(id) || id < 0 || !Number.isFinite(x) || !Number.isFinite(y) ||
    x < 35 || x > 925 || y < 35 || y > 605)) throw new RangeError("Paint additions must fit on the paper")
  const random = sceneRandom(seed, `watercolor:${study}`)
  const shapes: WashShape[] = [], ink: string[] = []
  const add = (id: string, points: Point[], role: PigmentRole, strength = 1, outline = false) =>
    shapes.push({ id, points, role, strength, outline })

  if (study === "Petal party") {
    const flowers = [
      { x: 177, y: 294, size: 67 }, { x: 350, y: 202, size: 87 },
      { x: 515, y: 322, size: 69 }, { x: 676, y: 227, size: 84 }, { x: 795, y: 360, size: 53 },
    ]
    flowers.forEach((flower, index) => {
      const x = flower.x + (random() - 0.5) * 28, y = flower.y + (random() - 0.5) * 38
      const size = flower.size * (0.9 + random() * 0.2)
      const base = { x: x + (random() - 0.5) * 60, y: 557 + random() * 20 }
      const sway = (random() - 0.5) * 65
      ink.push(`M${base.x} ${base.y} C${base.x + sway} ${y + 155} ${x - sway} ${y + 70} ${x} ${y}`)
      for (let j = 0; j < 2; j++) {
        const t = 0.35 + j * 0.23
        const start = { x: x + (base.x - x) * t, y: y + (base.y - y) * t }
        const end = { x: start.x + (j === 0 ? -1 : 1) * (45 + random() * 24), y: start.y - 39 - random() * 20 }
        add(`flower-${index}-leaf-${j}`, leaf(start, end, 15 + random() * 10), "leaf", 0.8)
        ink.push(`M${start.x} ${start.y} Q${(start.x + end.x) / 2} ${end.y + 20} ${end.x} ${end.y}`)
      }
      const petals = index % 2 === 0 ? 5 : 7
      const phase = random() * Math.PI * 2
      for (let j = 0; j < petals; j++) {
        const angle = phase + j / petals * Math.PI * 2
        const distance = size * 0.48
        add(`flower-${index}-petal-${j}`, oval(x + Math.cos(angle) * distance, y + Math.sin(angle) * distance,
          size * 0.55, size * 0.37, angle, random), index % 2 === 0 ? "petal" : "alternate", 0.75 + random() * 0.3, j === 0)
      }
      add(`flower-${index}-heart`, oval(x, y, size * 0.22, size * 0.21, 0, random), "sun", 1.25)
      for (let j = 0; j < 5; j++) {
        const px = x + (random() - 0.5) * size * 0.2, py = y + (random() - 0.5) * size * 0.2
        ink.push(`M${px} ${py} l1.5 2`)
      }
    })
    for (let i = 0; i < 9; i++) {
      const x = 160 + i * 82 + (random() - 0.5) * 20
      ink.push(`M${x} 573 q-6 -15 -12 -21 M${x} 573 q0 -16 8 -28`)
    }
    add("loose-petal", oval(87, 487, 19, 11, -0.7, random), "petal", 0.65)
    add("loose-petal-two", oval(864, 165, 17, 10, 0.4, random), "alternate", 0.65)
  } else if (study === "Colour puddles") {
    const puddles = [
      [255, 265, 135, 117], [435, 228, 135, 127], [650, 297, 130, 131],
      [350, 407, 133, 100], [550, 420, 145, 104],
    ]
    const roles: PigmentRole[] = ["petal", "sun", "alternate", "alternate", "leaf"]
    puddles.forEach(([x, y, rx, ry], i) => {
      add(`puddle-${i}`, oval(x + (random() - 0.5) * 26, y + (random() - 0.5) * 22, rx, ry, random(), random),
        roles[i], 0.82, i === 0 || i === 2)
    })
    for (let i = 0; i < 8; i++) {
      add(`puddle-drop-${i}`, oval(130 + random() * 700, 125 + random() * 410, 7 + random() * 13, 6 + random() * 8, random(), random),
        roles[i % roles.length], 0.7)
    }
  } else {
    const stems = [{ x: 245, y: 540, tipX: 295, tipY: 155 }, { x: 485, y: 560, tipX: 453, tipY: 112 },
      { x: 690, y: 535, tipX: 755, tipY: 205 }]
    stems.forEach((stem, i) => {
      ink.push(`M${stem.x} ${stem.y} Q${stem.x - 20} ${stem.tipY + 90} ${stem.tipX} ${stem.tipY}`)
      for (let j = 0; j < 5; j++) {
        const t = 0.15 + j * 0.155
        const start = { x: stem.x + (stem.tipX - stem.x) * t, y: stem.y + (stem.tipY - stem.y) * t }
        const sign = j % 2 === 0 ? -1 : 1
        const end = { x: start.x + sign * (62 + random() * 32), y: start.y - 64 - random() * 22 }
        add(`sprig-${i}-leaf-${j}`, leaf(start, end, 22 + random() * 12), j === 3 ? "alternate" : "leaf", 0.75 + random() * 0.35, j === 1)
        ink.push(`M${start.x} ${start.y} Q${end.x} ${start.y - 25} ${end.x} ${end.y}`)
      }
    })
    add("fallen-leaf", leaf({ x: 797, y: 536 }, { x: 867, y: 480 }, 26), "sun", 0.8, true)
  }

  dabs.forEach(({ x, y, id }) => {
    const dabRandom = sceneRandom(seed, `dab:${id}`)
    const roles: PigmentRole[] = ["petal", "alternate", "sun", "leaf"]
    add(`dab-${id}`, oval(x, y, 22 + dabRandom() * 26, 20 + dabRandom() * 25, dabRandom() * Math.PI, dabRandom),
      roles[id % roles.length], 0.7)
  })
  return { seed, shapes, ink }
}
