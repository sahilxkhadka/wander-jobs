// Works out the eight main tasks of each tech job, and which of them people already hand to an AI.
// Run it by hand when one of the two sources has a new release, then put any new task in plain words in src/data/tasks.ts.
//   Tasks: O*NET 31.1 Database, US Department of Labor (CC BY 4.0). The eight that people in the job rate as most important.
//   AI: Anthropic Economic Index, labor market impacts, December 2026 (CC BY). What people used Claude for in August and
//   November 2025. A task counts when Anthropic gives it any use at all, which takes enough work-related use to see.
import fs from "node:fs"

const TASKS = "https://www.onetcenter.org/dl_files/database/db_31_1_csv"
const AI = "https://huggingface.co/datasets/Anthropic/EconomicIndex/resolve/main/labor_market_impacts/2026_12"
const JOBS = [
  "11-2021.00",
  "11-3021.00",
  "15-1211.00",
  "15-1212.00",
  "15-1221.00",
  "15-1232.00",
  "15-1242.00",
  "15-1243.01",
  "15-1244.00",
  "15-1252.00",
  "15-1253.00",
  "15-1254.00",
  "15-1255.00",
  "15-1299.08",
  "15-1299.09",
  "15-2041.00",
  "15-2051.01",
  "17-2061.00",
  "17-2199.08",
  "27-1024.00",
]
const table = async (url) => {
  const answer = await fetch(url)
  if (!answer.ok) throw new Error(`${url}: ${answer.status}`)
  const rows = [[]]
  // A cell is either in quotes, with any quotes inside it doubled, or plain.
  for (const [, quoted, plain, end] of (await answer.text()).matchAll(
    /(?:"((?:[^"]|"")*)"|([^",\r\n]*))(,|\r?\n|$)/g,
  )) {
    rows.at(-1).push(quoted?.replaceAll('""', '"') ?? plain)
    if (end !== ",") rows.push([])
  }
  const [head, ...rest] = rows.filter((r) => r.length > 1)
  return rest.map((r) => Object.fromEntries(head.map((name, i) => [name, r[i]])))
}
const [statements, ratings, use, matches] = await Promise.all([
  table(`${TASKS}/task_statements.csv`),
  table(`${TASKS}/task_ratings.csv`),
  table(`${AI}/task_penetration.csv`),
  table(`${AI}/task_matches.csv`),
])
const used = new Map(use.map((r) => [r.task, Number(r.penetration)]))
// Tasks that joined the list after the AI figures were made can't show any use, so they are left out.
const seen = new Set(matches.map((r) => r.task_27_2))
const weight = new Map(
  ratings
    .filter((r) => r["Scale ID"] === "IM")
    .map((r) => [r["O*NET-SOC Code"] + r["Task ID"], Number(r["Data Value"])]),
)
const out = {}
for (const code of JOBS) {
  const all = statements.filter((r) => r["O*NET-SOC Code"] === code && seen.has(r.Task))
  const by = (r) => weight.get(code + r["Task ID"]) ?? 0
  const main = all.toSorted((a, b) => by(b) - by(a)).slice(0, 8)
  if (main.length < 8) throw new Error(`${code}: only ${main.length} tasks`)
  out[code] = Object.fromEntries(main.map((r) => [r["Task ID"], used.get(r.Task) > 0]))
  console.log(`\n${code} ${main[0].Title}`)
  for (const r of main) console.log(`${used.get(r.Task) > 0 ? "AI" : "  "} ${r["Task ID"]} ${r.Task}`)
}
fs.writeFileSync(new URL("../src/data/tasks.json", import.meta.url), JSON.stringify(out, null, 2) + "\n")
