import assert from "node:assert/strict"
import { test } from "node:test"
import { check, number, WHAT } from "../server/ask.js"
import { both } from "../src/cv/careful.ts"
import { hide } from "../src/cv/hide.ts"
import { ABILITIES } from "../src/cv/know.ts"
import { read } from "./fixtures.mjs"

const CV = `Curriculum Vitae
MAYA RAI | Senior Web Developer | +977 984-1234567 | maya.rai@example.com
Lalitpur, Nepal
github.com/mayarai
Date of Birth: 12 March 1994
SUMMARY
Maya Rai is a web developer with 6 years of work in Node.js and ASP.NET.
EXPERIENCE
Web Developer, Himal Soft (2016 - 2020)
04.2016 - 05.2018 Trainee
Handled 1 200 000 requests a day
REFERENCES
John Smith, manager at Himal Soft, 9841234567`

test("name, contact details and referees are taken out before a CV may be sent", () => {
  const t = hide(CV)
  for (const x of ["maya", "rai", "984", "@", "github", "1994", "Lalitpur", "Smith"]) {
    assert.ok(!new RegExp(`(?<![a-z])${x}`, "i").test(t), `"${x}" is still in:\n${t}`)
  }
})

test("work, dates and numbers stay", () => {
  const t = hide(CV)
  for (const x of ["Senior Web Developer", "Node.js", "ASP.NET", "2016 - 2020", "04.2016 - 05.2018", "1 200 000"]) {
    assert.ok(t.includes(x), `"${x}" is missing from:\n${t}`)
  }
})

test("no made-up CV keeps an email address", () => {
  for (const x of [...read("people"), ...read("more-cvs")]) assert.ok(!/@\w+\.\w/.test(hide(x.text)), x.name)
})

test("every ability is described for the language model, and nothing else is", () => {
  assert.deepEqual(Object.keys(WHAT).sort(), ABILITIES.map((a) => a.id).sort())
})

test("the exam only uses abilities that exist", () => {
  for (const x of read("skills")) {
    for (const id of x.more.flatMap((l) => l.split(","))) assert.ok(id in WHAT, `${x.name}: ${id}`)
  }
})

const lines = number("Run a team of nine\n\nGot the supplier down by 12%")
const say = (...found) => JSON.stringify({ found })
test("an answer only counts when its words are in the CV", () => {
  const a = check(
    "Here you go:\n```json\n" +
      say(
        { id: "lead", line: 1, words: "run a team of nine", level: 3 },
        { id: "vendor", line: 1, words: "Supplier down by 12%", level: 2 },
        { id: "sql", line: 1, words: "wrote SQL queries", level: 3 },
        { id: "astronaut", line: 1, words: "Run a team", level: 3 },
        { id: "constructor", line: 1, words: "Run a team", level: 3 },
      ) +
      "\n```",
    lines,
  )
  assert.deepEqual(a, {
    found: [
      { id: "lead", line: "Run a team of nine", level: 3 },
      { id: "vendor", line: "Got the supplier down by 12%", level: 2 },
    ],
    dropped: 3,
  })
})

test("an answer that was cut off keeps its whole entries, and nonsense is refused", () => {
  const cut = say({ id: "lead", line: 1, words: "team of nine", level: 9 }).slice(0, -2) + ',{"id":"ven'
  assert.deepEqual(check(cut, lines).found, [{ id: "lead", line: "Run a team of nine", level: 3 }])
  assert.equal(check("I can't help with that.", lines), null)
  assert.deepEqual(check(say(), lines).found, [])
})

test("a second reading adds what the first one missed", () => {
  const p = { s: 0.6, line: "", hit: "team" }
  const have = both({ lead: p, net: p }, [
    { id: "lead", line: "Run a team of nine", level: 3 },
    { id: "vendor", line: "Got the supplier down by 12%", level: 2 },
  ])
  assert.ok(have.lead.s > 0.9 && have.vendor.s > 0.7 && have.net.s < 0.5)
})
