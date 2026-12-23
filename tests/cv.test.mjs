import assert from "node:assert/strict"
import { test } from "node:test"
import { wake } from "../src/cv/brain.ts"
import { kindOf } from "../src/cv/kind.ts"
import { fits, picks } from "../src/cv/match.ts"
import { understand } from "../src/cv/read.ts"
import { model, read } from "./fixtures.mjs"

const brain = wake(model)
const people = read("people").map((person) => {
  const found = understand(person.text, brain, model.usual)
  const all = fits(found.have)
  const top = [...all].sort((a, b) => b.fit - a.fit).slice(0, 3)
  return { ...person, found, all, top: top.map((x) => x.id) }
})
const known = people.filter((x) => x.job !== "-")
const names = (list) => list.map((x) => x.name)

test("no other document is read as a CV", () => {
  const wrong = read("not-cvs").filter((x) => kindOf(x.text).is === "cv")
  assert.deepEqual(names(wrong), [])
})

test("no CV is turned away, and at most one is asked about", () => {
  const all = [...read("people"), ...read("more-cvs")].map((x) => ({ ...x, is: kindOf(x.text).is }))
  assert.deepEqual(names(all.filter((x) => x.is === "no")), [])
  const asked = names(all.filter((x) => x.is === "maybe"))
  assert.ok(asked.length <= 1, `asked about: ${asked.join(", ")}`)
})

test("the job title is right for at least 25 of 27 people", () => {
  const wrong = known.filter((x) => x.found.id !== x.job)
  assert.ok(known.length - wrong.length >= 25, `wrong for: ${names(wrong).join(", ")}`)
})

test("everyone's real job is among the three they look like most", () => {
  assert.deepEqual(names(known.filter((x) => !x.top.includes(x.job))), [])
})

test("everyone gets a closest match, and never the job they have", () => {
  for (const x of people) {
    const { near } = picks(x.all, x.found.id, x.found.years)
    assert.ok(near, `${x.name} got nothing`)
    assert.notEqual(near.id, x.found.id, `${x.name} was told to become what they are`)
  }
})
