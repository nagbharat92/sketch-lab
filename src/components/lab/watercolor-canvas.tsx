import { useEffect, useRef } from "react"
import { sceneRandom } from "./bloom-math"
import { noise } from "./bloom-monstera-variegation"
import { WATERCOLOR_PALETTES, WATERCOLOR_SIZE } from "./watercolor-scene"
import type { WatercolorPaint } from "./watercolor-paint"

export function WatercolorCanvas({ paint, palette, seed, onError }: {
  paint?: WatercolorPaint; palette: number; seed: number; onError: (error: Error) => void
}) {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const canvas = ref.current
    if (!canvas || !paint) return
    const context = canvas.getContext("2d")
    if (!context) {
      onError(new Error("This browser could not create the watercolor canvas"))
      return
    }
    const colors = WATERCOLOR_PALETTES[palette]
    context.clearRect(0, 0, canvas.width, canvas.height)
    context.globalCompositeOperation = "source-over"
    for (const wash of paint.washes) {
      context.fillStyle = colors[wash.role]
      context.globalAlpha = wash.alpha
      for (const points of wash.layers) {
        context.beginPath()
        context.moveTo(points[0], points[1])
        for (let i = 2; i < points.length; i += 2) context.lineTo(points[i], points[i + 1])
        context.closePath()
        context.fill()
      }
    }
    // A small reusable tooth pattern removes a little pigment rather than laying grey noise over it.
    const tile = document.createElement("canvas")
    tile.width = tile.height = 192
    const tooth = tile.getContext("2d")
    if (!tooth) {
      onError(new Error("This browser could not create the paper texture"))
      return
    }
    const pixels = tooth.createImageData(tile.width, tile.height)
    const random = sceneRandom(seed, "watercolor-paper")
    for (let i = 3; i < pixels.data.length; i += 4) {
      const grain = random()
      const x = ((i - 3) / 4) % tile.width, y = Math.floor((i - 3) / 4 / tile.width)
      const cloud = noise(seed, x / 38, y / 38) * 0.65 + noise(seed + 71, x / 15, y / 15) * 0.35
      pixels.data[i] = Math.max(0, 13 + cloud * 28 + (grain < 0.04 ? 30 + random() * 35 : random() * 9))
    }
    tooth.putImageData(pixels, 0, 0)
    const pattern = context.createPattern(tile, "repeat")
    if (!pattern) {
      onError(new Error("This browser could not prepare the paper texture"))
      return
    }
    context.globalAlpha = 1
    context.globalCompositeOperation = "destination-out"
    context.fillStyle = pattern
    context.fillRect(0, 0, canvas.width, canvas.height)
    context.globalCompositeOperation = "source-over"
  }, [paint, palette, seed, onError])
  return <canvas ref={ref} width={WATERCOLOR_SIZE.width} height={WATERCOLOR_SIZE.height}
    className="watercolor-pigment" aria-hidden="true" />
}
