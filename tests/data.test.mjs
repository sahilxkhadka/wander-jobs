import assert from "node:assert/strict"
import { test } from "node:test"
import { ABILITIES, FAMILIES, MADE_OF } from "../src/cv/know.ts"
import { JOBS } from "../src/data/report.ts"
import { ROADMAPS, roadmapAt } from "../src/data/roadmaps.ts"

const jobs = JOBS.map((x) => x.id).sort()
const abilities = new Set(ABILITIES.map((x) => x.id))

test("every job has a roadmap and a list of what it is made of", () => {
  assert.deepEqual(Object.keys(ROADMAPS).sort(), jobs)
  assert.deepEqual(Object.keys(MADE_OF).sort(), jobs)
  for (const id of jobs) assert.match(roadmapAt(id), /^https:\/\/roadmap\.sh\/[a-z0-9-]+$/)
})

test("jobs and families only use abilities that exist", () => {
  for (const [id, parts] of Object.entries(MADE_OF)) {
    for (const [ability, weight] of parts) {
      assert.ok(abilities.has(ability), `${id} uses "${ability}"`)
      assert.ok(weight >= 1 && weight <= 3, `${id} gives ${ability} a weight of ${weight}`)
    }
  }
  for (const x of FAMILIES.flat()) assert.ok(abilities.has(x), `a family uses "${x}"`)
})

test("new jobs minus lost jobs gives the change, give or take rounding", () => {
  for (const x of JOBS) {
    assert.ok(Math.abs(x.add - x.lose - x.net) <= 1, `${x.id}: ${x.add} - ${x.lose} is not ${x.net}`)
  }
})
