// What the site knows, as plain text for AI assistants. The MCP server and the command line tool both answer with these.
// They only take short choices from fixed lists, never the text of a CV. The assistant reads the CV where it already is,
// and says which abilities it saw. The jobs are then picked by the same code as on the site.
import { ABILITIES, MADE_OF, SHOWN } from "../cv/know"
import { KNOWN, span } from "../cv/match"
import { ability, fromGuess, movesOf, road, type Me } from "../cv/me"
import { lines, past, type Proof } from "../cv/read"
import { ADS_DATE, ADS_PLACES, adsFor, BUREAU, BUREAU_AVERAGE, verdict } from "../data/opinions"
import { AVERAGE, find, JOBS, jobOf, PLACES, RANKED, WORLD, type Job } from "../data/report"
import { ROADMAPS, roadmapAt } from "../data/roadmaps"
import { dutiesOf, helped, listOf } from "../data/tasks"

export { ABILITIES, JOBS }
export const SITE = "https://jobs.wanderpx.com"
export type Can = { id: string; level: number }
export type Who = { job?: string; can?: Can[]; years?: number }
/** Something the caller can put right. The message says how. */
export class Unknown extends Error {}

const more = (n: number) => (n === 0 ? "no change" : `${Math.abs(n)} ${n < 0 ? "fewer" : "more"} for every 100 today`)
const list = (l: string[]) => l.map((x) => `- ${x}`).join("\n")
const names = (ids: string[]) => ids.map((id) => ability[id].name).join(", ")

const REPORT =
  "World Economic Forum, Future of Jobs Report 2027: what over 1,500 large employers expect from 2027 to 2032, not a forecast. The job figures were measured from a chart on page 24, so allow about one either way."
const OURS = "The matches, the learning times and the advice are Wander Jobs' own rough estimates, not the report's."
const sources = (...l: string[]) => `Sources\n${list([...l, `See it acted out at ${SITE}`])}`

/** Finds one of the 28 jobs by its id, its name or a job title people use for it. */
export function findJob(said: string): Job {
  const q = said.trim().slice(0, 80)
  const low = q.toLowerCase()
  const own = JOBS.find((j) => [j.id, j.one, j.many].some((x) => x.toLowerCase() === low))
  if (own) return own
  const title = past(lines(q.charAt(0).toUpperCase() + q.slice(1)))[0]?.id
  const near = find(q)
  if (title) return jobOf(title)
  if (near[0]) return near[0]
  throw new Unknown(
    `There is no tech job like "${q}" here. These are the ones there are:\n${jobNames()}\nFor someone who works outside tech, leave their job out and give their abilities instead.`,
  )
}
const jobNames = () => JOBS.map((j) => `${j.id}: ${j.one}`).join("\n")

export const listJobs = () =>
  [
    "The 28 tech jobs, from the fastest growing to the fastest shrinking. The number is the change by 2032 for every 100 jobs today, worldwide.",
    [...RANKED]
      .reverse()
      .map((j) => `${j.id}: ${j.one}, ${j.net > 0 ? "+" : ""}${j.net}`)
      .join("\n"),
    `The average for all jobs, in tech or not, is +${AVERAGE}.`,
    sources(REPORT),
  ].join("\n\n")

export function outlook(said: string) {
  const j = findJob(said)
  const us = BUREAU[j.id]
  const who = listOf(j.id)
  const [, name, why] = ROADMAPS[j.id]
  return [
    `${j.one} (${j.id})`,
    `By 2032, worldwide: ${more(j.net)}. ${j.add} new ones open and ${j.lose} go away. All jobs together: ${more(AVERAGE)}.\n${j.why} (report p. ${j.page})`,
    `Second opinions. ${verdict(j)}.\n${list([
      `US Bureau of Labor Statistics, 2025 to 2035: ${more(us.change)}, for ${us.group}${us.near ? `. It has no figure for ${j.many}, this is the closest` : ""}. All US jobs: ${more(BUREAU_AVERAGE)}.`,
      `Job ads on Indeed for "${adsFor(j.id, "US").name}" on ${ADS_DATE}, where 100 is February 2020: ${ADS_PLACES.map(
        ([id, place]) => {
          const { now, before } = adsFor(j.id, id)
          return `${place} ${now} (a year before: ${before})`
        },
      ).join(", ")}.`,
    ])}`,
    `What the job is, and what people already hand to an AI (${helped(j.id)} of the 8 main tasks of ${who.who}${who.near ? ", the closest job on the US list" : ""}):\n${list(dutiesOf(j.id).map((d) => `${d.sign}: ${d.says}${d.ai ? " [AI is used for this]" : ""}`))}`,
    `What it is made of, most important first: ${names([...MADE_OF[j.id]].sort((a, b) => b[1] - a[1]).map((x) => x[0]))}.`,
    `Advice: ${j.tip}`,
    `Learn it step by step: ${name}, ${roadmapAt(j.id)}${why ? ` (the closest roadmap: ${why})` : ""}`,
    sources(
      REPORT,
      "US Bureau of Labor Statistics, Employment Projections 2025 to 2035.",
      "Indeed Hiring Lab, CC BY 4.0.",
      "O*NET 31.1 Database by USDOL/ETA, CC BY 4.0, shortened and put in other words. USDOL/ETA has not approved, endorsed, or tested these modifications.",
      "Anthropic Economic Index, CC BY. It covers one product, Claude, in August and November 2025, so a task without a mark wasn't seen much, not impossible.",
      OURS,
    ),
  ].join("\n\n")
}

export function compare(said: string[]) {
  const all = [...new Set(said.map(findJob))]
  if (all.length < 2) throw new Unknown("Give at least two different jobs to compare.")
  return [
    ...all.map((j) =>
      [
        `${j.one} (${j.id})`,
        list([
          `By 2032, worldwide: ${more(j.net)} (${j.add} new, ${j.lose} gone, report p. ${j.page})`,
          `US forecast to 2035: ${more(BUREAU[j.id].change)}${BUREAU[j.id].near ? `, for the closest group it has, ${BUREAU[j.id].group}` : ""}. ${verdict(j)}.`,
          `AI is already used for ${helped(j.id)} of its 8 main tasks`,
          `The heart of it: ${names(MADE_OF[j.id].filter((x) => x[1] === 3).map((x) => x[0]))}`,
        ]),
      ].join("\n"),
    ),
    sources(
      REPORT,
      "US Bureau of Labor Statistics, O*NET 31.1 (CC BY 4.0, changed) and the Anthropic Economic Index (CC BY).",
      OURS,
    ),
  ].join("\n\n")
}

export const listAbilities = () =>
  [
    "The 70 abilities that tech jobs are made of, and how long each takes to learn from nothing.",
    ABILITIES.map((a) => `${a.id}: ${a.name} (${["", "weeks", "months", "a year or so"][a.size]})`).join("\n"),
    "Levels: 1 studied or only mentioned, 2 used at work, 3 a main part of the work.",
  ].join("\n\n")

const SURE = [0, 0.42, 0.74, 0.92] // the same as for a careful reading on the site, see src/cv/careful.ts
function meet({ job, can = [], years }: Who): Me {
  const id = job ? findJob(job).id : ""
  if (!can.length) {
    if (!id) throw new Unknown("Say which job they have now, or which abilities they have. Both together is best.")
    return { ...fromGuess(id, []), years: years ?? 5 }
  }
  const have: Record<string, Proof> = {}
  const put = (a: string, s: number) => {
    if ((have[a]?.s ?? 0) < s) have[a] = { s, line: "", hit: "" }
  }
  // A job title proves a little by itself, as it does when the site reads a CV.
  for (const [a, w] of id ? MADE_OF[id] : []) if (w > 1) put(a, w === 3 ? 0.62 : 0.35)
  for (const x of can) {
    if (!ability[x.id]) throw new Unknown(`"${x.id}" is not on the list of abilities. Look it up in the list first.`)
    put(x.id, SURE[Math.min(3, Math.max(1, Math.round(x.level) || 1))])
  }
  return { title: "", id, years: years ?? 0, have, lines: [], guess: false, english: true, added: [] }
}
const basis = (me: Me, who: Who) =>
  me.guess
    ? `This is a guess from the job alone: what ${jobOf(me.id).many} can usually do. Abilities from a real CV make it better.`
    : who.years === undefined
      ? "Years of work were not given, so jobs that need experience, like security manager, were left out."
      : ""

export function nextMoves(who: Who) {
  const me = meet(who)
  const m = movesOf(me)
  const { near, best, brave } = m.picks
  const picks = [
    ["Closest match", near],
    ["Growing fast", best],
    ["Boldest jump", brave],
  ] as const
  // The closest match has to use something they can do. Otherwise it's better to say nothing.
  const good = picks.filter((x) => x[1] && x[1].have.length > 0)
  if (!good.length) {
    return "Nothing here fits well enough to suggest. That says something about this list of 28 tech jobs, not about the person. More abilities may help, also ones from outside tech."
  }
  return [
    me.id && `Now: ${jobOf(me.id).one}, ${more(jobOf(me.id).net)} by 2032.`,
    ...good.map(([label, f]) => {
      const j = jobOf(f!.id)
      return `${label}: ${j.one} (${j.id})\n${list([
        `By 2032: ${more(j.net)}`,
        `They already do: ${names(f!.have)}`,
        f!.learn.length ? `New to them: ${names(f!.learn)}` : "Nothing big is missing",
        `Learning on the side: ${span(f!.months)}`,
        `Roadmap: ${roadmapAt(j.id)}`,
      ])}`
    }),
    basis(me, who),
    sources(REPORT, OURS),
  ]
    .filter(Boolean)
    .join("\n\n")
}

export function plan(to: string, who: Who) {
  const me = meet(who)
  const j = findJob(to)
  if (j.id === me.id) throw new Unknown("That is the job they have now. Pick another one.")
  const m = movesOf(me)
  const way = road(m, j.id)
  const [, name, why] = ROADMAPS[j.id]
  const fresh = way.filter((x) => !x.known)
  return [
    `From ${me.id ? jobOf(me.id).one : "here"} to ${j.one}. Learning on the side: ${span(m.by[j.id].months)}.`,
    `They already do: ${names(way.filter((x) => x.known).map((x) => x.id)) || "nothing on the list for this job yet"}.`,
    fresh.length
      ? `New to them, in a good order, each with a first thing to try:\n${fresh
          .map((x, i) => {
            const a = ability[x.id]
            const some = (me.have[x.id]?.s ?? 0) > 0.3 && (me.have[x.id]?.s ?? 0) < KNOWN
            return `${i + 1}. ${SHOWN.has(x.id) ? "Practise" : "Learn"}: ${a.name}${some ? " (they know a little)" : ""}. ${a.start}`
          })
          .join("\n")}`
      : "Nothing big is missing. The next step is showing it.",
    `Then: offer to do one small piece of the job, at work or for a friend. 64 in 100 employers count past work among the best ways to judge someone, against 23 for a degree (report p. 89).`,
    `What to aim for: ${j.tip}`,
    `Roadmap: ${name}, ${roadmapAt(j.id)}${why ? ` (the closest one: ${why})` : ""}`,
    basis(me, who),
    sources(REPORT, OURS),
  ]
    .filter(Boolean)
    .join("\n\n")
}

export function place(said: string) {
  const q = said.trim().toLowerCase().slice(0, 80)
  const all = Object.values(PLACES)
  const same = { usa: "united states", us: "united states", uk: "united kingdom" }[q] ?? q
  const p =
    all.find((x) => x.name.toLowerCase() === same) ??
    all.find((x) => same.length > 3 && x.name.toLowerCase().includes(same))
  if (!p) {
    throw new Unknown(
      `The report has no page on "${said.trim().slice(0, 80)}". Try the region it is in. The report covers: ${all.map((x) => x.name).join("; ")}.`,
    )
  }
  return [
    p.name,
    list([
      `${p.churn} in 100 jobs of any kind will be new or gone by 2032 (worldwide ${WORLD.churn})`,
      `${p.skills} in 100 of the skills people use will be different (worldwide ${WORLD.skills})`,
      `${p.hiring} in 100 employers expect more hiring in their field (worldwide ${WORLD.hiring})`,
      p.ai === null
        ? "No figure for AI jobs"
        : `AI and machine learning jobs: ${more(p.ai)} (worldwide ${more(WORLD.ai)})`,
      ...p.jobs
        .filter((x) => !x[0].startsWith("AI and"))
        .map(([name, here, world]) => `${name}: ${more(here)} (worldwide ${more(world)})`),
    ]),
    `Report pages ${p.page} and ${p.page + 1}. These come from a smaller group of employers than the worldwide figures.`,
    sources(REPORT),
  ].join("\n\n")
}
