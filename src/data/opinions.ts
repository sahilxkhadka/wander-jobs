// What others say about the same jobs, to put next to the report.
// The US forecast is from the Bureau of Labor Statistics, Employment Projections 2025 to 2035, table 1.2, read on
// 2026-12-23. The number is the change for every 100 jobs. It counts jobs in fewer, wider groups than the report.
// "near" marks a group that isn't this job, only the closest one the bureau has.
import raw from "./hiring.json"
import type { Job } from "./report"

type Forecast = { group: string; change: number; near?: true }
const G = (group: string, change: number, near?: true): Forecast => ({ group, change, near })
const DEVS = "software developers"
const OTHER = "other computer occupations"
export const BUREAU: Record<string, Forecast> = {
  ai: G("computer research scientists", 21.8, true),
  dw: G("database architects", 9.4),
  math: G("statisticians", 11),
  big: G("data scientists", 34.6, true),
  da: G("data scientists", 34.6),
  de: G("database architects", 9.4, true),
  bi: G("data scientists", 34.6),
  sec: G("IT managers", 15.8, true),
  auto: G("computer systems analysts", 7.9, true),
  iot: G("computer hardware engineers", 9.1, true),
  info: G("information security analysts", 21),
  rob: G("other engineers", 3.7),
  net: G("database and network administrators and architects", 1.1),
  ops: G(DEVS, 10.2, true),
  sys: G(OTHER, 5.1),
  ict: G("computer support specialists", -2.7),
  dba: G("database administrators", -0.1),
  fs: G(DEVS, 10.2),
  dt: G("IT managers", 15.8, true),
  fin: G(DEVS, 10.2, true),
  bc: G(OTHER, 5.1),
  pm: G("project management specialists", 6.7),
  prod: G("marketing managers", 6.9, true),
  swe: G(DEVS, 10.2),
  ux: G("web and digital interface designers", 6),
  gd: G("graphic designers", -1.7),
  qa: G("software testers", 5.7),
  web: G("web developers", 3.8),
}
export const BUREAU_AVERAGE = 3.5 // all jobs in the US

type Ads = Record<string, number[]>
const ads = raw as { date: string; places: Record<string, Ads> }
export const ADS_DATE = ads.date
export const ADS_PLACES: [id: string, name: string, within: string][] = [
  ["US", "US", "the US"],
  ["GB", "UK", "the UK"],
  ["DE", "Germany", "Germany"],
  ["FR", "France", "France"],
  ["CA", "Canada", "Canada"],
  ["AU", "Australia", "Australia"],
]
const KIND: Record<string, string> = {
  ...Object.fromEntries(["dw", "math", "big", "da", "de", "bi"].map((id) => [id, "data"])),
  ...Object.fromEntries(["sec", "info", "net", "sys", "ict", "dba"].map((id) => [id, "it"])),
  pm: "project",
  gd: "design",
  ux: "design",
}
const NAMES: Record<string, string> = {
  software: "Software",
  data: "Data",
  it: "IT support and systems",
  project: "Project management",
  design: "Design and arts",
}
/** Job ads for work like this, for every 100 there were in February 2020. */
export function adsFor(job: string, place: string) {
  const here = ads.places[place]
  const kind = here[KIND[job]] ? KIND[job] : "software"
  const [now, before] = here[kind]
  return { name: NAMES[kind], now, before }
}

const way = (n: number) => (n > 2 ? 1 : n < -2 ? -1 : 0)
/** Do the two forecasts point the same way? */
export function verdict(j: Job) {
  const a = way(j.net)
  const b = way(BUREAU[j.id].change)
  if (a && a === -b) return "They don’t agree"
  if (a === b) return a > 0 ? "Both see growth" : a < 0 ? "Both see it shrink" : "Both see little change"
  return "They half agree"
}
