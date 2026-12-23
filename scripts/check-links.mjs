// Opens every roadmap the site links to, and fails when one is gone. Runs once a week on GitHub.
import "../tests/hooks.mjs"
const { ROADMAPS, roadmapAt } = await import("../src/data/roadmaps.ts")

const links = [...new Set(Object.keys(ROADMAPS).map(roadmapAt))]
const gone = []
for (const link of links) {
  const status = await fetch(link, { signal: AbortSignal.timeout(20000) }).then(
    (r) => r.status,
    (e) => e.name,
  )
  console.log(status, link)
  if (status === 404 || status === 410) gone.push(link) // anything else may just be a busy or shy server
}
if (gone.length) {
  console.error(`\nGone:\n${gone.join("\n")}\nPick another page in src/data/roadmaps.ts.`)
  process.exit(1)
}
