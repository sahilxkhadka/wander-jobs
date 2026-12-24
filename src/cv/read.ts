// Reads a CV the way a person skims one: what have you done, for how long, and which lines prove it.
// Nothing here talks to a server. The text goes in, a short summary comes out.
import { ABILITIES, IMPLIED, LOOSE, MADE_OF, OTHER, SAYS, SHOWN, TITLES } from "./know"
import { LIKE } from "./like"
import { near, plain, type Brain } from "./brain"
import { cap } from "./words"

export type Proof = { s: number; line: string; hit: string } // s: how sure we are, 0 to 1. hit: the words that gave it away
export type Past = { title: string; id: string; from: number; to: number }
export type Reading = {
  title: string
  id: string
  years: number
  path: Past[]
  have: Record<string, Proof>
  lines: string[]
  english: boolean
  send?: string // what may be sent for a careful reading, after a yes. Filled in by worker.ts
}
type Line = { t: string; part: Part; from: number; to: number; list: boolean }
type Part = "top" | "work" | "study" | "skills" | "other"

/* Lines */
export const HEAD: [Part, RegExp][] = [
  [
    "work",
    /^(work|professional|employment|relevant|industry|career|job|internship|teaching|research|volunteer(ing)?|project|personal|academic|key|selected|side|freelance)?\s*(and |& )?(experiences?|employment( history| record)?|work history|career history|history|projects?( experience| details| work)?|internships?|volunteer(ing)?( experience| work)?|achievements?|accomplishments|responsibilities)$/,
  ],
  [
    "study",
    /^(education(al)?( details| background| qualifications?| history)?( (and|&) (training|certifications?|qualifications?))?|academics?( background| qualifications?| credentials| details)?|qualifications?|studies|schooling|training|courses?|coursework)$/,
  ],
  [
    "skills",
    /^((technical|core|key|professional|computer|it|hard|soft|main|relevant|other|personal|additional|programming)\s*)?(skills?( (summary|set|details|matrix|highlights))?|competenc(y|ies)|expertise|technolog(y|ies)|tools?|areas? of expertise|strengths|proficienc(y|ies)|tech stack|languages? (and|&) (tools|technologies|frameworks))( (and|&) [a-z ]{3,24})?$/,
  ],
  [
    "top",
    /^((professional|career|executive|personal|brief)\s*)?(summary|profile|objectives?|about( me)?|overview|statement|introduction|bio)$/,
  ],
  [
    "other",
    /^(references?|referees?|hobbies( (and|&) interests)?|interests( (and|&) hobbies)?|(spoken )?languages?( known| spoken)?|personal (details|information|data|particulars)|declaration|awards?( (and|&) (honou?rs|achievements))?|honou?rs( (and|&) awards)?|certifications?( (and|&) \w+)?|certificates|licen[cs]es?( (and|&) certifications?)?|publications|contacts?( (details|information|me))?|extra.?curricular( activities)?)$/,
  ],
]
const NOW = new Date()
const YEAR = NOW.getFullYear() + NOW.getMonth() / 12
const MONTHS = "jan feb mar apr may jun jul aug sep oct nov dec".split(" ")
const MON = `(?:${MONTHS.join("|")})[a-z]*`
const Y4 = "(?:19|20)\\d\\d"
const DAY = `(?:(?:\\d{1,2}(?:st|nd|rd|th)?\\s+)?(${MON})\\.?,?\\s*'?(${Y4}|\\d\\d)(?!\\d)|(?:\\d{1,2}[/.-])?(\\d{1,2})\\s?[/.-]\\s?(${Y4})|(${Y4}))` // five groups
const SPAN = new RegExp(
  `(?<![\\d/])${DAY}\\s*(?:-|–|—|to|until|till|through|→)+\\s*(?:${DAY}|(present|current|currently|now|till date|to date|till now|date|ongoing|today|heute|actualidad|presente|actual|aujourd'hui|attuale|oggi|heden|nu|atual))`,
  "gi",
)
const SINCE = new RegExp(`(?:since|from|seit|depuis|desde|dal|sinds)\\s+${DAY}`, "i")
const when = (m: (string | undefined)[], end: boolean) => {
  let v = +(m[1] ?? m[3] ?? m[4])!
  if (v < 100) v += v > 60 ? 1900 : 2000
  if (v > YEAR + 12) v -= 57 // Nepali calendar
  const n = m[0] ? MONTHS.indexOf(m[0].toLowerCase().slice(0, 3)) : m[2] ? +m[2] - 1 : -1
  return v + (n >= 0 && n < 12 ? (n + (end ? 1 : 0)) / 12 : 0.5)
}
const dates = (t: string): [number, number] | null => {
  if (!/\d\d/.test(t)) return null
  let a = 0
  let b = 0
  for (const m of t.matchAll(SPAN)) {
    const f = when(m.slice(1, 6), false)
    const l = m[11] ? YEAR : when(m.slice(6, 11), true)
    if (f > 1960 && f <= YEAR + 0.1 && l >= f && l <= YEAR + 8) {
      a = a ? Math.min(a, f) : f
      b = Math.max(b, Math.min(l, YEAR))
    }
  }
  if (!a) {
    const m = t.match(SINCE)
    if (m) {
      const f = when(m.slice(1, 6), false)
      if (f > 1960 && f < YEAR) return [f, YEAR]
    }
  }
  return a ? [a, b] : null
}
/** How many stretches of time a text names, and how many of them run until today. */
export const spans = (t: string) => {
  const all = [...t.matchAll(SPAN)]
  return { all: all.length, now: all.filter((m) => m[11] && !/^date$/i.test(m[11])).length }
}
const STUDY =
  /\b(bachelor|master'?s?|b\.? ?sc|m\.? ?sc|b\.? ?tech|m\.? ?tech|b\.? ?e\b|m\.? ?e\b|bca|mca|bba|mba|b\.? ?com|b\.? ?a\b|m\.? ?a\b|ph\.? ?d|diploma|degree|university|college|school|slc|see|\+2|10\+2|high school|graduat\w+|gpa|cgpa|coursework)\b/i
const BULLET = /^\s*(?:[•●▪■◦○‣⁃∙·*➢➤►▶✓✔»§]|[-–—](?=\s)|o(?=\s+[A-Z])|\d{1,2}[.)](?=\s))+\s*/

export function lines(text: string): Line[] {
  const raw = text
    .normalize("NFKC")
    .replace(/\r/g, "\n")
    .replace(/[\u200b-\u200d\ufeff\u00ad]/g, "")
    .replace(/[‘’]/g, "'")
    .replace(/[“”]/g, '"')
    .replace(/([a-z])-\n([a-z])/g, "$1$2")
    .replace(/\s*[•●▪■◦‣⁃➢➤►✓✔]\s*/g, "\n• ")
    .split("\n")
  // Join a sentence that was broken over two lines.
  const join: string[] = []
  for (const r of raw) {
    const t = r.replace(/[ \t\u00a0]+/g, " ").trim()
    if (!t) {
      join.push("")
      continue
    }
    const last = join[join.length - 1]
    if (last && last.length > 45 && !/[.:;!?]$/.test(last) && /^[a-z(&]/.test(t) && !BULLET.test(t)) {
      join[join.length - 1] = last + " " + t
    } else join.push(t)
  }
  const out: Line[] = []
  let part: Part = "top"
  let span: [number, number] | null = null
  let gap = 0
  for (const t0 of join) {
    const t = t0.replace(BULLET, "").trim()
    if (!t) continue
    const h = plain(t)
      .replace(/[^a-z&+ ]/g, " ")
      .replace(/\s+/g, " ")
      .trim()
    const colon = t.match(/^([A-Za-z&/ ]{4,40})\s*[:|-]\s*(.*)$/)
    const c = colon
      ? plain(colon[1])
          .replace(/[^a-z& ]/g, " ")
          .replace(/\s+/g, " ")
          .trim()
      : ""
    const is = (x: string) => HEAD.find((k) => k[1].test(x))?.[0]
    const now = t.length < 48 ? is(h) : undefined
    const lead = !now && c ? is(c) : undefined
    if (now) {
      part = now
      span = null
      continue
    }
    if (lead) {
      part = lead
      span = null
    }
    const d = dates(t)
    if (d) {
      span = d
      gap = 0
    } else if (++gap > 14) span = null
    const learn = STUDY.test(t) && t.length < 140 && part !== "work"
    const p: Part = learn && part !== "skills" ? "study" : part
    for (const s of (lead ? colon![2] : t).split(/(?<=[a-z)]{2}[.;!?])\s+(?=[A-Z])/)) {
      if (s.trim().length < 2) continue
      const bits = s.split(/[,;|/]/).length
      const words = s.split(/\s+/).length
      out.push({ t: s.trim(), part: p, from: span?.[0] ?? 0, to: span?.[1] ?? 0, list: bits > 2 && words / bits < 3.2 })
    }
  }
  return out
}

/* Job titles */
const esc = (w: string) => w.replace(/[.*+?^${}()|[\]\\/&]/g, "\\$&")
type Name = { re: RegExp; id: string }
let names: Name[]
const titles = () =>
  (names ??= [...Object.entries(TITLES), ["", OTHER] as const]
    .flatMap(([id, l]) => l.split("|").map((w) => ({ w, id })))
    .sort((a, b) => b.w.length - a.w.length)
    .map(({ w, id }) => ({ id, re: new RegExp(`(?<![a-z])${esc(w).replace(/ |-/g, "[ -]?")}(?![a-z])`, "i") }))
    .concat(LOOSE.map(([w, id]) => ({ id, re: new RegExp(`(?<![\\w.])(?:${w})(?![a-z])`, "i") }))))
/** Whether a line names a job. */
export const titled = (t: string) => titles().some((n) => n.re.test(t))
const LEVEL = /\b(senior|sr\.?|junior|jr\.?|lead|principal|staff|chief|head|associate|assistant|trainee|intern)\s*$/i
const NOT =
  /\b(for|with|to|by|of|and|the|a|an|our|other|reporting|managed|supervis\w+|under|from|helped|support\w*|team|become|as well as)\s*$/i

export function past(L: Line[]): (Past & { score: number; at: number })[] {
  const out: (Past & { score: number; at: number })[] = []
  L.forEach((l, at) => {
    if (
      l.part === "other" ||
      l.t.length > 170 ||
      (l.part === "skills" && (l.list || l.t.length > 60)) ||
      (l.part === "study" && STUDY.test(l.t))
    ) {
      return
    }
    for (const n of titles()) {
      const m = n.re.exec(l.t)
      if (!m) continue
      const before = l.t.slice(0, m.index)
      const up = before.match(LEVEL)
      const start = up ? before.length - up[0].length : m.index
      const lead = before.slice(0, start)
      if (NOT.test(lead)) break
      // A title stands near the start of a short line, or next to dates.
      const near = Math.max(
        ...[-2, -1, 0, 1, 2].map((k) => {
          const o = L[at + k]
          return o && dates(o.t) ? 1 : 0
        }),
      )
      const words = lead.trim() ? lead.trim().split(/\s+/).length : 0
      const first = l.t.trimStart()[0]
      const ok = words <= 6 && (l.t.length < 90 || !!dates(l.t)) && first === first?.toUpperCase()
      const deep = words <= 8 && at < 14 // "Experienced data analyst with five years..."
      if (!ok && !deep) break
      const d = dates(l.t) ?? [1, 2, -1, -2].map((k) => L[at + k] && dates(L[at + k].t)).find(Boolean) ?? null
      out.push({
        title: cap(l.t.slice(start, m.index + m[0].length)),
        id: n.id,
        from: d?.[0] ?? 0,
        to: d?.[1] ?? 0,
        at,
        score:
          (d ? 3 + (d[1] > YEAR - 0.2 ? 6 : 0) + (d[1] - 2000) / 6 : 0) +
          (at < 6 ? 5 : 0) +
          (l.part === "work" ? 2 : l.part === "study" || l.part === "skills" ? -1 : 0) +
          (near ? 1 : 0) -
          words * 0.3 -
          at / 200,
      })
      break
    }
  })
  return out.sort((a, b) => b.score - a.score)
}
const worked = (L: Line[], text: string) => {
  const spans = L.filter(
    (l) =>
      l.part !== "study" &&
      (l.part === "work" ? !/\b(bachelor|master of|b\.?sc|m\.?sc|diploma|degree)\b/i.test(l.t) : !STUDY.test(l.t)),
  )
    .map((l) => dates(l.t))
    .filter((x): x is [number, number] => !!x)
    .sort((a, b) => a[0] - b[0])
  let sum = 0
  let end = 0
  for (const [f, t] of spans) {
    const s = Math.max(f, end)
    if (t > s) sum += t - s
    end = Math.max(end, t)
  }
  const said = [...text.matchAll(/(\d{1,2})(?:\.\d)?\s*\+?\s*(?:years|yrs)\b(?![^.\n]{0,12}\bold\b)/gi)]
    .map((m) => +m[1])
    .filter((n) => n > 0 && n < 45)
  return sum > 0.2 ? Math.min(45, sum) : said.length ? Math.max(...said.slice(0, 2)) : 0
}

/* Abilities */
// "Presented results to product managers" says something about them, not about you.
const ROLE = /(manager|engineer|analyst|developer|designer|scientist|owner|administrator|admin|architect|tester)s?$/i
const others = (l: string, m: RegExpMatchArray) =>
  ROLE.test(m[0]) && (/s$/i.test(m[0]) || NOT.test(l.slice(0, m.index)))
type Word = { re: RegExp; w: number }
let packs: { id: string; full: Word; half: Word; weak: Word; says: Word[] }[]
const group = (l: string[], w: number): Word => ({
  w,
  re: l.length
    ? new RegExp(
        `(?<![a-z0-9])(?:${l
          .map((x) => (x.includes("(?") ? x : esc(x).replace(/\\\*/g, "[a-z]*").replace(/ /g, "[ -]")))
          .sort((a, b) => b.length - a.length)
          .join("|")})(?![a-z0-9+#])`,
        "gi",
      )
    : /$^/g,
})
const says = (l: string[] = []) =>
  l.map((x): Word => ({
    w: x[0] === "~" ? 0.5 : 0.9,
    re: new RegExp(`(?<![a-z0-9])(?:${x.replace(/(^|\|)~/g, "$1")})(?![a-z0-9])`, "gi"),
  }))
const pack = () =>
  (packs ??= ABILITIES.map((a) => ({
    id: a.id,
    says: says(SAYS[a.id]),
    full: group(
      a.words.filter((w) => !/^[~!]/.test(w)),
      1,
    ),
    half: group(
      a.words.filter((w) => w[0] === "~").map((w) => w.slice(1)),
      0.5,
    ),
    weak: group(
      a.words.filter((w) => w[0] === "!").map((w) => w.slice(1)),
      0.4,
    ),
  })))
const TECH = new Set(
  "code python web react api mobile git autotest sql ml llm pipe spark model dba linux office net cloud iac ctr cicd watch secure detect embed robo chain".split(
    " ",
  ),
)
let feel: { id: string; v: Float32Array[] }[] | null = null

export function understand(text: string, brain: Brain | null, base?: Record<string, [number, number]>): Reading {
  const L = lines(text)
  const found: Record<string, { words: Map<string, number>; best: number; line: Line; hit: string }> = {}
  const weak: [string, string, Line][] = []
  const worth = (l: Line, hit: string) =>
    (l.part === "work" ? 3 : l.part === "top" ? 1.5 : l.part === "skills" ? 1 : 0.5) +
    (l.list ? -1 : 1) +
    (l.t.split(" ").length > 5 ? 1 : 0) +
    (/\d/.test(l.t) ? 0.3 : 0) -
    (l.t.length > 200 ? 0.6 : 0) -
    (dates(l.t) ? 2 : 0) +
    hit.length / 60
  const add = (id: string, hit: string, w: number, l: Line) => {
    const f = (found[id] ??= { words: new Map(), best: -9, line: l, hit })
    const k = plain(hit).replace(/[ -]+/g, " ")
    f.words.set(k, Math.max(f.words.get(k) ?? 0, w * (l.part === "study" || l.part === "other" ? 0.7 : 1)))
    const v = worth(l, hit)
    if (v > f.best) {
      f.best = v
      f.line = l
      f.hit = hit
    }
  }
  for (const l of L) {
    for (const p of pack()) {
      for (const g of [...p.says, p.full, p.half]) {
        for (const m of l.t.matchAll(g.re)) if (!others(l.t, m)) add(p.id, m[0], g.w, l)
      }
      for (const m of l.t.matchAll(p.weak.re)) if (!others(l.t, m)) weak.push([p.id, m[0], l])
    }
  }
  const tech = Object.entries(found).filter(([id, f]) => TECH.has(id) && Math.max(...f.words.values()) >= 1).length
  for (const [id, hit, l] of weak) {
    if (found[id] ? [...found[id].words.values()].some((w) => w >= 0.7) || tech > 3 : TECH.has(id) && tech > 3) {
      add(id, hit, 0.4, l)
    }
  }

  const have: Record<string, Proof> = {}
  for (const [id, f] of Object.entries(found)) {
    const sum = [...f.words.values()].reduce((a, b) => a + b, 0)
    const used = f.line.part === "work" && !f.line.list ? 0.12 : 0
    have[id] = { s: Math.min(1, 1 - Math.exp(-1.15 * sum) + used), line: f.line.t, hit: f.hit }
  }
  // Now the lines that say it in other words.
  if (brain) {
    feel ??= ABILITIES.filter((a) => SHOWN.has(a.id)).map((a) => ({
      id: a.id,
      v: [...LIKE[a.id], a.name].map((s) => brain.read(s)!).filter(Boolean),
    }))
    for (const l of L) {
      if (l.list || l.part === "other" || l.part === "study" || l.t.split(" ").length < 5) continue
      const v = brain.read(l.t)
      if (!v) continue
      const [one, two] = feel
        .map((f) => {
          const s = Math.max(...f.v.map((x) => near(v, x)))
          const [m, d] = base?.[f.id] ?? [0.2, 0.09]
          return { id: f.id, s, z: (s - m) / d }
        })
        .sort((a, b) => b.z - a.z)
      // Only when one meaning clearly stands out. A wrong guess is worse than none.
      if (one.s < 0.46 || one.z < 3.4 || one.z - two.z < 0.5) continue
      const p = Math.min(0.72, 0.5 + (one.z - 3.4) * 0.06)
      const old = have[one.id]
      if (!old) have[one.id] = { s: p, line: l.t, hit: "" }
      else {
        if (!old.hit && p > old.s) old.line = l.t
        old.s = Math.min(1, 1 - (1 - old.s) * (1 - p * 0.6))
      }
    }
  }
  const P = past(L)
  // A title proves something by itself, even when the lines below it don't spell it out.
  P.slice(0, 4).forEach((p, i) => {
    const give = p.id
      ? MADE_OF[p.id].filter((x) => x[1] > 1).map(([id, w]) => [id, w === 3 ? 0.62 : 0.35] as const)
      : (IMPLIED.find((x) => x[0].test(p.title))?.[1].split(" ") ?? []).map((id) => [id, 0.56] as const)
    for (const [id, s0] of give) {
      const s = s0 * (i ? 0.85 : 1)
      const old = have[id]
      if (!old) have[id] = { s, line: "", hit: p.title }
      else old.s = Math.min(1, 1 - (1 - old.s) * (1 - s * 0.7))
    }
  })
  const seen = new Set<string>()
  const path = P.filter((p) => !seen.has(p.title.toLowerCase()) && seen.add(p.title.toLowerCase())).map(
    ({ title, id, from, to }) => ({ title, id, from, to }),
  )
  const common = plain(text).match(/\b(the|and|of|to|in|with|for|a|on|from|by|at)\b/g)?.length ?? 0
  const all = text.split(/\s+/).length
  return {
    title: path[0]?.title ?? "",
    id: path[0]?.id ?? "",
    years: Math.round(worked(L, text) * 10) / 10,
    path,
    have,
    lines: L.filter(
      (l) => (l.part === "work" || l.part === "top") && !l.list && l.t.split(" ").length > 5 && l.t.length < 320,
    ).map((l) => l.t),
    english: all < 40 || common / all > 0.05,
  }
}
