import assert from "node:assert/strict"
import test from "node:test"
import {
  generateWatercolorScene, MAX_WATERCOLOR_DABS, watercolorOutline, WATERCOLOR_STUDIES,
} from "../src/components/lab/watercolor-scene.ts"
import { generateWatercolorPaint, WATERCOLOR_LAYERS } from "../src/components/lab/watercolor-paint.ts"
import { createWatercolorClient } from "../src/components/lab/watercolor-client.ts"

test("watercolor studies are seeded, varied, finite and bounded", () => {
  for (const study of WATERCOLOR_STUDIES) {
    for (let seed = 1; seed <= 100; seed++) {
      const scene = generateWatercolorScene(seed, study)
      assert.deepEqual(scene, generateWatercolorScene(seed, study))
      assert.notDeepEqual(scene.shapes, generateWatercolorScene(seed + 1, study).shapes)
      assert(scene.shapes.length > 5 && scene.shapes.length <= 55)
      assert(scene.ink.length <= 50)
      assert.equal(new Set(scene.shapes.map(({ id }) => id)).size, scene.shapes.length)
      for (const shape of scene.shapes) {
        assert(shape.points.length <= 14)
        assert(watercolorOutline(shape.points).endsWith(" Z"))
        assert(!watercolorOutline(shape.points, false).endsWith(" Z"))
        for (const { x, y } of shape.points) {
          assert(Number.isFinite(x) && Number.isFinite(y))
          assert(x >= 25 && x <= 930 && y >= 35 && y <= 605)
        }
      }
    }
  }
})

test("paint replay is deterministic with a fixed, finite layer budget", () => {
  for (const study of WATERCOLOR_STUDIES) {
    for (const water of [0, 60, 100]) {
      const scene = generateWatercolorScene(7, study)
      const before = structuredClone(scene)
      const paint = generateWatercolorPaint(scene, water, 62)
      assert.deepEqual(paint, generateWatercolorPaint(scene, water, 62))
      assert.deepEqual(scene, before)
      assert(paint.vertices < 120000)
      for (const wash of paint.washes) {
        assert.equal(wash.layers.length, WATERCOLOR_LAYERS)
        assert(wash.alpha > 0 && wash.alpha < 0.1)
        for (const layer of wash.layers) {
          assert(layer instanceof Float32Array)
          assert(layer.length >= 6 && layer.length <= 2000)
          assert(layer.every(Number.isFinite))
        }
      }
    }
  }
})

test("pigment changes density without changing wash geometry; water changes wash geometry", () => {
  const scene = generateWatercolorScene(42, "Colour puddles")
  const pale = generateWatercolorPaint(scene, 60, 0)
  const bold = generateWatercolorPaint(scene, 60, 100)
  assert.deepEqual(pale.washes.map(({ layers }) => layers), bold.washes.map(({ layers }) => layers))
  assert(bold.washes.every((wash, i) => wash.alpha > pale.washes[i].alpha))
  assert.notDeepEqual(generateWatercolorPaint(scene, 0, 62), generateWatercolorPaint(scene, 100, 62))
})

test("adding paint preserves the original scene and previous splash geometry", () => {
  const base = generateWatercolorScene(1, "Petal party")
  const first = generateWatercolorScene(1, "Petal party", [{ x: 480, y: 320, id: 0 }])
  const second = generateWatercolorScene(1, "Petal party", [{ x: 480, y: 320, id: 0 }, { x: 35, y: 605, id: 1 }])
  assert.deepEqual(first.shapes.slice(0, -1), base.shapes)
  assert.deepEqual(second.shapes.slice(0, -1), first.shapes)
  assert.deepEqual(second.ink, base.ink)
  const max = generateWatercolorScene(1, "Petal party",
    Array.from({ length: MAX_WATERCOLOR_DABS }, (_, id) => ({ x: 480, y: 320, id })))
  assert.equal(max.shapes.length, base.shapes.length + MAX_WATERCOLOR_DABS)
})

test("invalid seeds, studies, additions and material values fail explicitly", () => {
  for (const seed of [0, -1, 0.5, NaN, Infinity, Number.MAX_SAFE_INTEGER + 1])
    assert.throws(() => generateWatercolorScene(seed, "Petal party"), RangeError)
  assert.throws(() => generateWatercolorScene(1, "unknown"), RangeError)
  for (const dab of [{ x: NaN, y: 100, id: 0 }, { x: 0, y: 0, id: 0 }, { x: 500, y: 650, id: 0 }])
    assert.throws(() => generateWatercolorScene(1, "Petal party", [dab]), RangeError)
  assert.throws(() => generateWatercolorScene(1, "Petal party",
    Array.from({ length: MAX_WATERCOLOR_DABS + 1 }, (_, id) => ({ x: 100, y: 100, id }))), RangeError)
  const scene = generateWatercolorScene(1, "Petal party")
  for (const value of [-1, 101, NaN, Infinity]) {
    assert.throws(() => generateWatercolorPaint(scene, value, 50), RangeError)
    assert.throws(() => generateWatercolorPaint(scene, 50, value), RangeError)
  }
})

test("splash identities preserve their washes when the oldest splash is removed", () => {
  const dabs = Array.from({ length: MAX_WATERCOLOR_DABS }, (_, id) => ({ x: 300 + id * 20, y: 350, id }))
  const before = generateWatercolorScene(7, "Colour puddles", dabs)
  const after = generateWatercolorScene(7, "Colour puddles", [...dabs.slice(1), { x: 480, y: 320, id: 10 }])
  assert.deepEqual(before.shapes.filter(({ id }) => id.startsWith("dab-") && id !== "dab-0"),
    after.shapes.filter(({ id }) => id.startsWith("dab-") && id !== "dab-10"))
})

test("generation keeps only the latest queued request and releases the worker", () => {
  const sent = [], received = []
  let terminated = false
  const worker = { postMessage: (request) => sent.push(request), terminate: () => { terminated = true } }
  const client = createWatercolorClient(worker, (response) => received.push(response))
  const request = (key) => ({ key, scene: generateWatercolorScene(1, "Colour puddles"), water: 60, pigment: 62 })
  client.submit(request("a"))
  client.submit(request("b"))
  client.submit(request("c"))
  assert.deepEqual(sent.map(({ key }) => key), ["a"])
  worker.onmessage({ data: { key: "a", error: "discarded old result" } })
  assert.deepEqual(sent.map(({ key }) => key), ["a", "c"])
  assert.equal(received.length, 0)
  worker.onmessage({ data: { key: "c", error: "visible error" } })
  assert.equal(received[0].key, "c")
  client.submit(request("d"))
  client.submit(request("e"))
  worker.onerror({ message: "Worker unavailable" })
  assert.equal(received.at(-1).key, "e")
  client.submit(request("f"))
  assert.deepEqual(received.at(-1), { key: "f", error: "Worker unavailable" })
  client.close()
  assert(terminated)
  assert.equal(worker.onmessage, null)
  assert.throws(() => client.submit(request("g")), /closed/)
})

test("worker protocol failures are surfaced against the latest requested painting", () => {
  const received = []
  const worker = { postMessage() {}, terminate() {} }
  const client = createWatercolorClient(worker, (response) => received.push(response))
  const scene = generateWatercolorScene(1, "Colour puddles")
  client.submit({ key: "old", scene, water: 60, pigment: 62 })
  client.submit({ key: "latest", scene, water: 60, pigment: 62 })
  worker.onmessage({ data: { key: "unexpected", error: "bad protocol" } })
  assert.deepEqual(received, [{ key: "latest", error: "Unexpected watercolor worker response" }])
  client.close()
})
