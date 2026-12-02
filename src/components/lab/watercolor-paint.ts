import { watercolorize } from "@watercolorizer/watercolorizer"
import { sceneRandom } from "./bloom-math.ts"
import type { PigmentRole, WatercolorScene } from "./watercolor-scene.ts"

export const WATERCOLOR_LAYERS = 24
export type PaintWash = { role: PigmentRole; alpha: number; layers: Float32Array[] }
export type WatercolorPaint = { washes: PaintWash[]; vertices: number }
export type WatercolorRequest = { key: string; scene: WatercolorScene; water: number; pigment: number }
export type WatercolorResponse =
  | { key: string; scene: WatercolorScene; paint: WatercolorPaint; milliseconds: number }
  | { key: string; error: string }

export function generateWatercolorPaint(scene: WatercolorScene, water: number, pigment: number): WatercolorPaint {
  if (![water, pigment].every((value) => Number.isFinite(value) && value >= 0 && value <= 100))
    throw new RangeError("Water and pigment must be between 0 and 100")
  const wetness = water / 100
  let vertices = 0
  const washes = scene.shapes.map((shape): PaintWash => {
    const random = sceneRandom(scene.seed, `wash:${shape.id}`)
    const points: [number, number][] = shape.points.map(({ x, y }) => [x, y])
    const weights = points.map(() => (0.12 + wetness * 0.9) * (0.55 + random() * 0.9))
    // Fixed evolution counts cap subdivision; more water changes displacement, not workload.
    const polygons = watercolorize(points, {
      random, vertexWeights: weights, preEvolutions: 1, evolutions: 4,
      layersPerEvolution: 6, layerEvolutions: 2,
      simplifyAfterPreEvolution: 0.65, simplifyEachEvolution: 0.8,
    })
    const layers = Array.from(polygons, (polygon) => {
      const layer = new Float32Array(polygon.length * 2)
      polygon.forEach(([x, y], index) => {
        if (!Number.isFinite(x) || !Number.isFinite(y)) throw new Error("Watercolor engine produced invalid coordinates")
        layer[index * 2] = x
        layer[index * 2 + 1] = y
      })
      vertices += polygon.length
      return layer
    })
    const density = (0.28 + pigment / 100 * 1.35) * shape.strength * (1 - wetness * 0.18)
    return { role: shape.role, alpha: 1 - Math.exp(-density / WATERCOLOR_LAYERS), layers }
  })
  return { washes, vertices }
}
