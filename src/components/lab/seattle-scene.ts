import { sceneRandom } from "./bloom-garden.ts"

export const SEATTLE_ATMOSPHERES = [
  {
    name: "Overcast morning",
    paper: "#faf1db", sky: "#cddfd5", ink: "#294b45", rain: "#6a8e81",
    buildings: ["#bb785a", "#d7a979", "#70998c", "#aac0a1"],
    distant: "#a6c3b5", glass: "#90b6af", trim: "#f5ddb5", foliage: "#567b61",
    window: "#f8df95", accent: "#b64d35", litChance: 0.18,
  },
  {
    name: "Grey afternoon",
    paper: "#f6edd9", sky: "#cddcde", ink: "#334f54", rain: "#769299",
    buildings: ["#be7e61", "#cead82", "#729c96", "#98aea4"],
    distant: "#a4bdba", glass: "#8aadb3", trim: "#f4dfbe", foliage: "#537b70",
    window: "#fce1a0", accent: "#b44e37", litChance: 0.32,
  },
  {
    name: "Rainy dusk",
    paper: "#f6e6cf", sky: "#9daebb", ink: "#35455a", rain: "#657d94",
    buildings: ["#ad715c", "#b59478", "#6b9290", "#8f9897"],
    distant: "#8296a4", glass: "#718fa4", trim: "#e9cfa6", foliage: "#496b65",
    window: "#ffdc8b", accent: "#a74935", litChance: 0.78,
  },
] as const

export const SEATTLE_GROUND = 393
export const SEATTLE_CROWN_Y = 196
export type SeattleFamily = "brick" | "tower" | "glass"
export type SeattleWindow = {
  x: number; y: number; width: number; height: number; lit: boolean; arched: boolean
}
export type SeattleBuilding = {
  id: string
  family: SeattleFamily
  layer: "city" | "street"
  x: number; width: number; height: number; top: number; base: number
  roofHeight: number; color: string
  windows: SeattleWindow[]
  rows: number; columns: number
  shop: "COFFEE" | "BOOKS" | "MARKET" | "FLOWERS" | null
  awning: boolean; fireEscape: boolean; roofEquipment: boolean
}
export type SeattleScene = {
  seed: number
  atmosphere: typeof SEATTLE_ATMOSPHERES[number]
  needleX: number
  buildings: SeattleBuilding[]
  distant: { x: number; width: number; top: number; step: number }[]
  trees: { x: number; y: number; size: number; lean: number }[]
  pedestrian: { x: number; y: number; umbrella: number; direction: number }
  wind: number
  drops: { x: number; y: number; length: number; duration: number; delay: number; opacity: number }[]
}

function makeBuilding(
  seed: number, id: string, family: SeattleFamily, layer: SeattleBuilding["layer"],
  x: number, width: number, height: number, base: number, atmosphere: SeattleScene["atmosphere"],
): SeattleBuilding {
  const random = sceneRandom(seed, `seattle-building-${id}`)
  const roofHeight = family === "tower" ? 32 : family === "glass" ? 13 : 9
  const top = base - height
  const shop = layer === "street" ? (["COFFEE", "BOOKS", "MARKET", "FLOWERS"] as const)[Math.floor(random() * 4)] : null
  const floorHeight = family === "glass" ? 17 : 22
  const shopHeight = shop ? 39 : 12
  const columns = Math.max(2, Math.floor(width / (family === "glass" ? 13 : 20)))
  const rows = Math.max(shop ? 0 : 1, Math.floor((height - roofHeight - shopHeight - 21) / floorHeight) + 1)
  const pitch = (width - 16) / columns
  const windows = Array.from({ length: rows * columns }, (_, j) => ({
    x: x + 8 + (j % columns + 0.16) * pitch,
    y: top + roofHeight + 8 + Math.floor(j / columns) * floorHeight,
    width: pitch * (family === "glass" ? 0.78 : 0.62),
    height: family === "glass" ? 12 : 13,
    lit: random() < atmosphere.litChance,
    arched: family !== "glass" && Math.floor(j / columns) === 0,
  }))
  return {
    id, family, layer, x, width, height, top, base, roofHeight, windows, columns, rows, shop,
    color: family === "glass" ? atmosphere.glass : atmosphere.buildings[Math.floor(random() * atmosphere.buildings.length)],
    awning: shop !== null && random() > 0.2,
    fireEscape: family === "brick" && layer === "city" && width > 57,
    roofEquipment: family !== "tower" && random() > 0.3,
  }
}

export function generateSeattle(seed: number): SeattleScene {
  if (!Number.isSafeInteger(seed) || seed < 0) throw new RangeError("Seattle seed must be a non-negative safe integer")
  const mood = sceneRandom(seed, "seattle-atmosphere")
  const atmosphere = SEATTLE_ATMOSPHERES[Math.floor(mood() * SEATTLE_ATMOSPHERES.length)]
  const composition = sceneRandom(seed, "seattle-composition")
  const needleX = 390 + composition() * 22
  const buildings: SeattleBuilding[] = []
  const add = (id: string, family: SeattleFamily, layer: SeattleBuilding["layer"], x: number, w: number, h: number, base: number) =>
    buildings.push(makeBuilding(seed, id, family, layer, x, w, h, base, atmosphere))

  // Tall accents flank the crown; low overlapping blocks may cross the lower supports.
  add("old-tower", "tower", "city", 78 + composition() * 17, 61 + composition() * 13, 165 + composition() * 25, 360)
  add("left-brick", "brick", "city", 52, 76 + composition() * 14, 103 + composition() * 24, 368)
  add("left-glass", "glass", "city", 170 + composition() * 12, 66 + composition() * 17, 132 + composition() * 32, 362)
  add("left-warehouse", "brick", "city", 236 + composition() * 9, 57 + composition() * 14, 96 + composition() * 20, 374)
  add("right-glass", "glass", "city", 487 + composition() * 10, 70 + composition() * 16, 189 + composition() * 33, 363)
  add("right-tower", "tower", "city", 583 + composition() * 10, 57 + composition() * 12, 145 + composition() * 35, 370)
  if (composition() > 0.45) add("right-brick", "brick", "city", 547, 68, 115 + composition() * 20, 376)

  const street = sceneRandom(seed, "seattle-street")
  add("corner-shop", "brick", "street", 63, 84 + street() * 15, 64 + street() * 20, 390)
  add("next-shop", "brick", "street", 156 + street() * 8, 73 + street() * 13, 74 + street() * 20, 395)
  add("small-shop", "brick", "street", 279 + street() * 9, 55 + street() * 9, 52 + street() * 14, 387)
  add("right-shop", "brick", "street", 474 + street() * 5, 81 + street() * 13, 65 + street() * 20, 392)
  add("far-shop", "brick", "street", 576 + street() * 6, 74 + street() * 10, 53 + street() * 23, 394)

  const horizon = sceneRandom(seed, "seattle-horizon")
  const distant = Array.from({ length: 10 }, (_, i) => ({
    x: 47 + i * 62 + horizon() * 6, width: 64 + horizon() * 16,
    top: 257 + horizon() * 53, step: 5 + horizon() * 13,
  }))
  const trees = [
    { x: 250 + street() * 8, y: 393, size: 35 + street() * 8, lean: -3 + street() * 6 },
    { x: 445 + street() * 9, y: 389, size: 42 + street() * 7, lean: -3 + street() * 6 },
  ]
  const pedestrian = {
    x: needleX - 17 + street() * 30, y: 395,
    umbrella: 13 + street() * 3, direction: street() > 0.5 ? 1 : -1,
  }
  const weather = sceneRandom(seed, "seattle-rain")
  const wind = (weather() - 0.5) * 0.5
  const count = 28 + Math.floor(weather() * 25)
  const drops = Array.from({ length: count }, () => {
    const duration = 2.1 + weather() * 1.8
    return {
      x: 58 + weather() * 604, y: weather() * 310,
      length: 7 + weather() * 11,
      duration, delay: -weather() * duration,
      opacity: 0.2 + weather() * 0.25,
    }
  })
  return { seed, atmosphere, needleX, buildings, distant, trees, pedestrian, wind, drops }
}

export function seattleBuildingPath(building: SeattleBuilding): string {
  const { x, width: w, top: y, roofHeight: r, base, family } = building
  const crown = family === "tower"
    ? `L${x} ${y + r} L${x + w * 0.13} ${y + r} L${x + w * 0.13} ${y + 18} L${x + w * 0.3} ${y + 18} L${x + w * 0.3} ${y + 7} L${x + w * 0.5} ${y} L${x + w * 0.7} ${y + 7} L${x + w * 0.7} ${y + 18} L${x + w * 0.87} ${y + 18} L${x + w * 0.87} ${y + r} L${x + w} ${y + r}`
    : family === "glass"
      ? `L${x} ${y + r} L${x + w * 0.74} ${y} L${x + w} ${y + 5}`
      : `L${x} ${y + r} L${x - 2} ${y + r} L${x - 2} ${y} L${x + w + 2} ${y} L${x + w + 2} ${y + r} L${x + w} ${y + r}`
  return `M${x} ${base} ${crown} L${x + w} ${base} Z`
}
