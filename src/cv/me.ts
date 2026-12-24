// What the page knows about you once it has read your CV, and what that says about each job.
import { JOBS, SKILLS } from "../data/report"
import { ABILITIES, MADE_OF } from "./know"
import { fits, KNOWN, picks, type Fit, type Picks } from "./match"
import type { Proof, Reading } from "./read"

export type Me = {
  title: string
  id: string
  years: number
  have: Record<string, Proof>
  lines: string[]
  guess: boolean
  english: boolean
  added: string[]
  send?: string // the CV without names and contact details, only until the page closes
  close?: number // how many abilities the careful reading added, once it is done
} // added: the laptop stickers the CV put on
export const ability = Object.fromEntries(ABILITIES.map((a) => [a.id, a])) as Record<string, (typeof ABILITIES)[number]>

export const fromCv = (r: Reading): Me => ({
  title: r.title,
  id: r.id,
  years: r.years,
  have: r.have,
  lines: r.lines,
  guess: false,
  english: r.english,
  added: [],
  send: r.send,
})
// Which abilities each of the report's skills hints at, for the laptop stickers and for people without a CV at hand.
const HINTS: Record<string, string> = {
  ai: "aiuse llm ml",
  data: "ml pipe python sql",
  sec: "secure detect net",
  tech: "fix office",
  agile: "change",
  ideas: "visual ui",
  solve: "code stats fix",
  learn: "sci",
  lead: "lead",
  team: "agile stake",
  risk: "risk test",
  robots: "robo ctrl rpa",
  design: "ui visual",
  teach: "teach",
  maths: "maths stats",
  words: "write",
  code: "code",
}
export const stickersOf = (me: Me) =>
  SKILLS.filter(
    (k) =>
      !["agile", "ideas", "solve", "learn", "team", "tech"].includes(k.id) &&
      HINTS[k.id].split(" ").some((a) => (me.have[a]?.s ?? 0) > 0.66 && (k.id !== "ai" || a !== "ml" || me.have.llm)),
  ).map((k) => k.id)
// What people in a job can usually do as well, next to what the job is made of. The digit is how well, out of ten.
const ALSO: Record<string, string> = {
  ai: "code8 git6",
  da: "code4 sci4",
  de: "code7 linux5",
  dw: "code4",
  math: "code4",
  auto: "code6",
  ops: "code5 net4",
  net: "fix6 itsm4",
  sys: "fix6",
  dba: "fix4 net3",
  iot: "net6",
  rob: "git5",
  fs: "code8 test5",
  swe: "web5 sql5",
  web: "code6 test3",
  qa: "code4 web3",
  bc: "web5",
  fin: "web4 test4",
}
// No CV: assume what the job usually takes, plus the stickers.
export const fromGuess = (job: string, stuck: string[]): Me => {
  const have: Record<string, Proof> = {}
  const put = (id: string, s: number) => {
    if ((have[id]?.s ?? 0) < s) have[id] = { s, line: "", hit: "" }
  }
  for (const [id, w] of MADE_OF[job]) put(id, [0, 0.35, 0.62, 0.85][w])
  for (const x of ALSO[job]?.split(" ") ?? []) put(x.slice(0, -1), +x.slice(-1) / 10)
  for (const k of stuck) HINTS[k]?.split(" ").forEach((id, i) => put(id, i ? 0.45 : 0.7))
  return { title: "", id: job, years: 5, have, lines: [], guess: true, english: true, added: [] }
}

export type Moves = { me: Me; all: Fit[]; by: Record<string, Fit>; picks: Picks }
let last: Moves | null = null
export const movesOf = (me: Me): Moves => {
  if (last?.me === me) return last
  const all = fits(me.have)
  const years = me.guess ? 5 : me.years
  return (last = { me, all, by: Object.fromEntries(all.map((f) => [f.id, f])), picks: picks(all, me.id, years) })
}
// The way to one job, as stones: what you already do first, then what's new, small things before big ones.
export type Stone = { id: string; known: boolean }
export const road = (m: Moves, id: string): Stone[] => {
  const f = m.by[id]
  const w = Object.fromEntries(MADE_OF[id])
  return [
    ...f.have.map((a) => ({ id: a, known: true })),
    ...[...f.learn]
      .sort((a, b) => ability[a].size - (w[a] > 1 ? 0.6 : 0) - (ability[b].size - (w[b] > 1 ? 0.6 : 0)) || w[b] - w[a])
      .map((a) => ({ id: a, known: false })),
  ]
}
// The line of the CV that says the most to someone hiring for that job.
export const bestLine = (m: Moves, id: string) => {
  const own = MADE_OF[id].filter(([a]) => (m.me.have[a]?.s ?? 0) >= KNOWN && m.me.have[a].line.split(" ").length > 4)
  const count = new Map<string, number>()
  for (const [a, w] of own) {
    const l = m.me.have[a].line
    count.set(l, (count.get(l) ?? 0) + w + (/\d/.test(l) ? 0.8 : 0))
  }
  return [...count].sort((a, b) => b[1] - a[1])[0]?.[0] ?? ""
}
export const short = (s: string, n = 130) => {
  const t = s.replace(/\s+/g, " ").trim()
  return t.length <= n ? t : t.slice(0, n).replace(/[\s,;:.–-]+\S*$/, "") + "…"
}
export const jobAt = (id: string) => JOBS.findIndex((j) => j.id === id)
