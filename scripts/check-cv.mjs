// Prints what the site would tell each made-up person in tests/fixtures/people.txt.
// Useful when you change the advice: npm run people, or npm run people web qa for just some of them.
import "../tests/hooks.mjs"
import { model, read } from "../tests/fixtures.mjs"
const { wake } = await import("../src/cv/brain.ts")
const { understand } = await import("../src/cv/read.ts")
const { fits, picks, span } = await import("../src/cv/match.ts")

const brain = wake(model)
const only = process.argv.slice(2)
const say = (x) => (x ? `${x.id} (${span(x.months)})` : "nothing")
for (const { name, text } of read("people").filter((x) => !only.length || only.includes(x.name))) {
  const found = understand(text, brain, model.usual)
  const all = fits(found.have)
  const { near, best, brave } = picks(all, found.id, found.years)
  const top = [...all].sort((a, b) => b.fit - a.fit).slice(0, 3)
  console.log(`\n${name}: ${found.title || "no title found"}`)
  console.log(`  looks like      ${top.map((x) => x.id).join(", ")}`)
  console.log(`  closest match   ${say(near)}`)
  console.log(`  growing fast    ${say(best)}`)
  console.log(`  boldest jump    ${say(brave)}`)
}
