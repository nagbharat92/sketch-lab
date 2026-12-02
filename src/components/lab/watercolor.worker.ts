import { generateWatercolorPaint, type WatercolorRequest, type WatercolorResponse } from "./watercolor-paint.ts"

self.addEventListener("message", ({ data }: MessageEvent<WatercolorRequest>) => {
  const start = performance.now()
  try {
    const paint = generateWatercolorPaint(data.scene, data.water, data.pigment)
    const response: WatercolorResponse = { key: data.key, scene: data.scene, paint, milliseconds: performance.now() - start }
    self.postMessage(response, { transfer: paint.washes.flatMap((wash) => wash.layers.map((layer) => layer.buffer)) })
  } catch (error) {
    const response: WatercolorResponse = { key: data.key, error: error instanceof Error ? error.message : String(error) }
    self.postMessage(response)
  }
})
