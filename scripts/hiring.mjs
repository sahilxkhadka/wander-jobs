// Fetches how many job ads there are today, from Indeed Hiring Lab (CC BY 4.0). GitHub runs it once a week.
// 100 is 1 February 2020. Every pair is [now, a year ago].
import fs from "node:fs"

const FROM = "https://raw.githubusercontent.com/hiring-lab/job_postings_tracker/master"
const PLACES = ["US", "GB", "DE", "FR", "CA", "AU"]
const SECTORS = {
  "Software Development": "software",
  "Data & Analytics": "data",
  "IT Infrastructure, Operations & Support": "it",
  "Project Management": "project",
  "Arts & Entertainment": "design",
}
const cells = (row) => [...row.matchAll(/"([^"]*)"|([^,]+)/g)].map((m) => m[1] ?? m[2])

const out = { date: "", places: {} }
for (const place of PLACES) {
  const answer = await fetch(`${FROM}/${place}/job_postings_by_sector_${place}.csv`)
  if (!answer.ok) throw new Error(`${place}: ${answer.status}`)
  const [head, ...rows] = (await answer.text()).trim().split(/\r?\n/).map(cells)
  const at = (name) => {
    const i = head.indexOf(name)
    if (i < 0) throw new Error(`${place}: no column "${name}"`)
    return i
  }
  const [date, index, kind, sector] = ["date", "indeed_job_postings_index", "variable", "display_name"].map(at)
  const total = rows.filter((r) => r[kind] === "total postings" && SECTORS[r[sector]])
  const last = total.reduce((a, r) => (r[date] > a ? r[date] : a), "")
  const before = `${last.slice(0, 4) - 1}${last.slice(4)}`
  const found = {}
  for (const [name, id] of Object.entries(SECTORS)) {
    const on = (day) => Math.round(Number(total.find((r) => r[sector] === name && r[date] === day)?.[index]))
    if (on(last) > 0 && on(before) > 0) found[id] = [on(last), on(before)]
  }
  if (!found.software) throw new Error(`${place}: no software ads for ${last}`)
  out.places[place] = found
  if (!out.date || last < out.date) out.date = last
}
fs.writeFileSync(new URL("../src/data/hiring.json", import.meta.url), JSON.stringify(out, null, 2) + "\n")
console.log(out.date, JSON.stringify(out.places))
