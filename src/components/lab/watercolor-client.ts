import type { WatercolorRequest, WatercolorResponse } from "./watercolor-paint.ts"

export function createWatercolorClient(worker: Worker, onResult: (response: WatercolorResponse) => void) {
  let active: WatercolorRequest | undefined
  let queued: WatercolorRequest | undefined
  let closed = false
  let failure: string | undefined
  const send = (request: WatercolorRequest) => {
    active = request
    worker.postMessage(request)
  }
  worker.onmessage = ({ data }: MessageEvent<WatercolorResponse>) => {
    if (closed) return
    if (data.key !== active?.key) {
      failure = "Unexpected watercolor worker response"
      const key = queued?.key ?? active?.key ?? data.key
      queued = undefined
      onResult({ key, error: failure })
      active = undefined
      return
    }
    active = undefined
    if (queued) {
      const next = queued
      queued = undefined
      send(next)
    } else {
      onResult(data)
    }
  }
  worker.onerror = (event) => {
    failure = event.message || "The watercolor worker failed"
    const key = queued?.key ?? active?.key
    active = queued = undefined
    if (key) onResult({ key, error: failure })
  }
  return {
    submit(request: WatercolorRequest) {
      if (closed) throw new Error("Watercolor generation client is closed")
      if (failure) {
        onResult({ key: request.key, error: failure })
      } else if (active) {
        queued = request
      } else {
        send(request)
      }
    },
    close() {
      closed = true
      active = queued = undefined
      worker.onmessage = worker.onerror = null
      worker.terminate()
    },
  }
}
