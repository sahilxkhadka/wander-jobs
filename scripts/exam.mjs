// The exam: which abilities does a reader find in the made-up CVs of tests/fixtures/skills.txt?
// Each CV lists the abilities it must find, and others that are fine to find. Anything else counts as wrong.
//   npm run exam                      today's reader, no account needed
//   npm run exam -- --ask [models]    also asks the language model the site uses, or the ones you name, or --all of them, with CLOUDFLARE_ACCOUNT_ID and CLOUDFLARE_API_TOKEN set
import "../tests/hooks.mjs"
import { model as meanings, read } from "../tests/fixtures.mjs"
import { ask, MODELS } from "../server/ask.js"
const { wake } = await import("../src/cv/brain.ts")
const { understand } = await import("../src/cv/read.ts")
const { fits, KNOWN } = await import("../src/cv/match.ts")
const { both } = await import("../src/cv/careful.ts")
const { hide } = await import("../src/cv/hide.ts")

const args = process.argv.slice(2)
const loud = args.includes("--loud")
const account = process.env.CLOUDFLARE_ACCOUNT_ID
const token = process.env.CLOUDFLARE_API_TOKEN
const brain = wake(meanings)
const ids = (s) => new Set((s ?? "").split(",").filter(Boolean))
const cvs = read("skills").map((x) => ({
  ...x,
  must: ids(x.more[0]),
  fine: ids(x.more[1]),
  quick: understand(x.text, brain, meanings.usual),
}))
const sure = (have) => Object.keys(have).filter((id) => have[id].s >= KNOWN)

function mark(name, answers) {
  let hit = 0
  let must = 0
  let wrong = 0
  let all = 0
  let job = 0
  let jobs = 0
  cvs.forEach((cv, i) => {
    const have = answers[i]
    const got = sure(have)
    const bad = got.filter((id) => !cv.must.has(id) && !cv.fine.has(id))
    const missed = [...cv.must].filter((id) => !got.includes(id))
    must += cv.must.size
    hit += cv.must.size - missed.length
    wrong += bad.length
    all += got.length
    if (cv.job !== "-") {
      jobs++
      const top = [...fits(have)].sort((a, b) => b.fit - a.fit).slice(0, 3)
      if (top.some((x) => x.id === cv.job)) job++
    }
    if (loud)
      console.log(`  ${cv.name}: missed ${missed.join(", ") || "nothing"}; wrong ${bad.join(", ") || "nothing"}`)
  })
  const pct = (a, b) => `${Math.round((100 * a) / (b || 1))}%`
  console.log(
    `${name}: found ${hit} of ${must} (${pct(hit, must)}), wrong ${wrong} of ${all} (${pct(wrong, all)}), right job in the top three ${job} of ${jobs}`,
  )
}

mark(
  "Quick reader",
  cvs.map((x) => x.quick.have),
)
if (args.includes("--ask")) {
  if (!account || !token) {
    console.log("Set CLOUDFLARE_ACCOUNT_ID and CLOUDFLARE_API_TOKEN to ask the language models too.")
    process.exit(1)
  }
  const named = args.filter((x) => x.startsWith("@"))
  for (const model of named.length ? named : args.includes("--all") ? MODELS : MODELS.slice(0, 1)) {
    const time = []
    let failed = 0
    let made = 0
    let read = 0
    let wrote = 0
    const one = async (cv) => {
      const t = performance.now()
      try {
        const x = await ask(hide(cv.text), { account, token, model })
        made += x.dropped
        read += x.usage?.prompt_tokens ?? 0
        wrote += x.usage?.completion_tokens ?? 0
        if (loud) console.log(`  ${cv.name}: ${x.found.map((f) => f.id + f.level).join(" ")}`)
        return x.found
      } catch (e) {
        failed++
        console.log(`  ${cv.name}: ${e.why ?? "error"} ${e.status ?? ""} ${e.message}`)
        if (e.why === "full") process.exit(1)
        return []
      } finally {
        time.push((performance.now() - t) / 1000)
      }
    }
    // Four at a time. One first, so a wrong setting shows at once and doesn't use up the day's allowance.
    console.log(`\n${model}`)
    const found = [await one(cvs[0])]
    if (failed) continue
    for (let i = 1; i < cvs.length; i += 4) found.push(...(await Promise.all(cvs.slice(i, i + 4).map(one))))
    time.sort((a, b) => a - b)
    console.log(
      `${model}: ${failed} failed, ${made} made-up entries dropped, ${Math.round(read / cvs.length)} tokens in and ${Math.round(wrote / cvs.length)} out per CV, usually ${time[time.length >> 1].toFixed(1)} s, at most ${time.at(-1).toFixed(1)} s`,
    )
    mark(
      "Alone",
      found.map((f) => both({}, f)),
    )
    mark(
      "With the quick reader",
      found.map((f, i) => both(cvs[i].quick.have, f, cvs[i].quick.id)),
    )
  }
}
