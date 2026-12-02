import assert from "node:assert/strict"
import test from "node:test"
import { generateSeattle, seattleBuildingPath, SEATTLE_ATMOSPHERES, SEATTLE_GROUND, SEATTLE_CROWN_Y } from "../src/components/lab/seattle-scene.ts"
import { buildingArtwork, postcardNeedle, seattleWindowPath, streetArtwork } from "../src/components/lab/seattle-geometry.ts"

test("Seattle seeds reproduce whole postcards and change skyline geometry", () => {
  for (const seed of [0, 1, 7, 42, 1985]) {
    assert.deepEqual(generateSeattle(seed), generateSeattle(seed))
  }
  assert.notDeepEqual(generateSeattle(1).buildings, generateSeattle(2).buildings)
})

test("invalid Seattle seeds fail explicitly", () => {
  for (const seed of [-1, 0.5, NaN, Infinity, Number.MAX_SAFE_INTEGER + 1]) {
    assert.throws(() => generateSeattle(seed), RangeError)
  }
})

test("two thousand architectural casts preserve the crown, fitted facades and detail budgets", () => {
  const moods = new Set()
  const counts = new Set()
  const shops = new Set()
  for (let seed = 0; seed < 2000; seed++) {
    const scene = generateSeattle(seed)
    moods.add(scene.atmosphere.name)
    counts.add(scene.buildings.length)
    assert(scene.buildings.length >= 11 && scene.buildings.length <= 12)
    assert.equal(new Set(scene.buildings.map((building) => building.id)).size, scene.buildings.length)
    assert.deepEqual(new Set(scene.buildings.map((building) => building.family)), new Set(["brick", "tower", "glass"]))
    assert.equal(scene.buildings.filter((building) => building.layer === "street").length, 5)
    assert.equal(scene.distant.length, 10)
    assert.equal(scene.trees.length, 2)
    assert(scene.buildings.some((building, i) => scene.buildings.some((other, j) =>
      j !== i && building.x < other.x + other.width && building.x + building.width > other.x)))
    assert(scene.distant.some((building) => building.x < scene.needleX && building.x + building.width > scene.needleX))
    assert(scene.drops.length >= 28 && scene.drops.length <= 52)
    assert(Math.abs(scene.wind) <= 0.25)
    for (const building of scene.buildings) {
      assert(building.x >= 52 && building.x + building.width <= 672)
      assert(building.top >= 141 && building.base <= SEATTLE_GROUND + 2)
      assert(Math.abs(building.top + building.height - building.base) < 1e-8)
      if (building.top < SEATTLE_CROWN_Y) {
        assert(building.x + building.width < scene.needleX - 70 || building.x > scene.needleX + 70)
      }
      assert.equal(building.windows.length, building.rows * building.columns)
      assert(seattleBuildingPath(building).endsWith(" Z"))
      assert(!seattleBuildingPath(building).includes("NaN"))
      if (building.shop) {
        shops.add(building.shop)
        assert.equal(building.layer, "street")
        assert.equal(building.family, "brick")
      }
      for (const window of building.windows) {
        assert(window.x > building.x)
        assert(window.x + window.width < building.x + building.width)
        assert(window.y > building.top + building.roofHeight)
        assert(window.y + window.height <= building.base - (building.shop ? 39 : 12))
        assert.equal(window.arched, building.family !== "glass" && window.y === building.top + building.roofHeight + 8)
        assert(seattleWindowPath(window).endsWith(" Z"))
      }
    }
    assert(scene.buildings.reduce((total, building) => total + building.windows.length, 0) < 240)
    assert(scene.pedestrian.x > scene.needleX - 20 && scene.pedestrian.x < scene.needleX + 20)
    assert(scene.trees.every((tree) => tree.size >= 35 && tree.size < 50 && tree.y <= SEATTLE_GROUND))
    for (const drop of scene.drops) {
      assert(drop.y >= 0 && drop.y < 310)
      assert(drop.length >= 7 && drop.length < 18)
      assert(drop.delay <= 0 && drop.delay > -drop.duration)
    }
  }
  assert.equal(moods.size, SEATTLE_ATMOSPHERES.length)
  assert.deepEqual([...counts].sort((a, b) => a - b), [11, 12])
  assert.equal(shops.size, 4)
})

test("architectural and street artwork is deterministic and bounded without filters", () => {
  for (let seed = 0; seed < 64; seed++) {
    const scene = generateSeattle(seed)
    const buildings = scene.buildings.flatMap((building) => buildingArtwork(building, scene.atmosphere, seed))
    const needle = postcardNeedle(scene.atmosphere)
    const street = streetArtwork(scene)
    assert.deepEqual(street, streetArtwork(scene))
    assert.deepEqual(buildings, scene.buildings.flatMap((building) => buildingArtwork(building, scene.atmosphere, seed)))
    assert(buildings.length < 700)
    assert(street.length < 65)
    assert(needle.length < 30)
    for (const mark of [...buildings, ...needle, ...street]) {
      assert(!/NaN|Infinity|undefined/.test(mark.d))
      assert(mark.d.startsWith("M"))
      assert(mark.opacity >= 0 && mark.opacity <= 1)
      assert(mark.weight >= 0 && mark.weight <= 3)
    }
  }
})
