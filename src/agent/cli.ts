// The same answers on the command line, for assistants that can run a script but have no MCP server set up.
// Built into plugins/wander-jobs/skills/career-move/scripts/jobs.mjs by npm run agent. It needs no network and no packages.
import {
  compare,
  listAbilities,
  listJobs,
  nextMoves,
  outlook,
  place,
  plan,
  Unknown,
  type Can,
  type Who,
} from "./answers"
export * from "./answers"

const HELP = `Wander Jobs: 28 tech jobs, where they are heading, and how to get from one to another.

  jobs                                  all 28 jobs and how much each grows or shrinks by 2032
  job <job>                             one job: growth, second opinions, tasks AI already does, roadmap
  compare <job> <job> ...               two or more jobs next to each other
  abilities                             the 70 abilities and their ids
  next [--job <job>] [--can <list>] [--years <n>]          up to three jobs to do next
  plan <job> [--job <job now>] [--can <list>] [--years <n>]  the way to one job
  place <country or region>             what employers there expect

A job is an id from "jobs" or a title like "frontend developer". Put quotes around names with spaces.
A list of abilities is ids with a level: --can sql:3,excel:2. Levels: 1 studied, 2 used at work, 3 a main part of the work.`

const cans = (s: string): Can[] =>
  s
    .split(",")
    .filter(Boolean)
    .map((x) => {
      const [id, level = "2"] = x.trim().split(":")
      if (!/^[123]$/.test(level)) throw new Unknown(`"${x}" needs a level from 1 to 3, like ${id}:2.`)
      return { id, level: +level }
    })

export function run(args: string[]): string {
  const rest: string[] = []
  const who: Who = {}
  for (let i = 0; i < args.length; i++) {
    const a = args[i]
    if (!a.startsWith("--")) rest.push(a)
    else {
      const v = args[++i]
      if (v === undefined) throw new Unknown(`${a} needs a value.`)
      if (a === "--job") who.job = v
      else if (a === "--can") who.can = cans(v)
      else if (a === "--years" && +v >= 0) who.years = +v
      else throw new Unknown(`I don't know ${a} ${v}.\n\n${HELP}`)
    }
  }
  const [what, ...names] = rest
  const one = names.join(" ")
  const need = () => {
    if (!one) throw new Unknown(`"${what}" needs a name.\n\n${HELP}`)
    return one
  }
  if (what === "jobs") return listJobs()
  if (what === "job") return outlook(need())
  if (what === "compare") return compare(names)
  if (what === "abilities") return listAbilities()
  if (what === "next") return nextMoves(who)
  if (what === "plan") return plan(need(), who)
  if (what === "place") return place(need())
  return HELP
}
