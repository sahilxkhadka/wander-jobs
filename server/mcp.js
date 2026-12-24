// The MCP server: lets an AI assistant ask what the site knows. api/mcp.js puts it online at /mcp.
// Every tool only reads, takes short choices from fixed lists and keeps nothing. None of them accepts the text of a CV.
import { createMcpHandler, McpServer } from "@modelcontextprotocol/server"
import { z } from "zod"
import * as know from "../plugins/wander-jobs/skills/career-move/scripts/jobs.mjs"

export const VERSION = "1.1.0"
const ids = know.ABILITIES.map((a) => a.id)
const Job = z
  .string()
  .min(1)
  .max(80)
  .describe('A job id from list_jobs, or a job title such as "frontend developer". Only the title, nothing else.')
const Now = Job.optional().describe("The job they have now, if it is a tech job. Leave it out otherwise.")
const Can = z
  .array(z.object({ id: z.enum(ids), level: z.number().int().min(1).max(3) }))
  .max(ids.length)
  .optional()
  .describe(
    "What they can do, as ids from list_abilities. Level 1: studied or only mentioned. 2: used at work. 3: a main part of their work.",
  )
const Years = z.number().min(0).max(60).optional().describe("Years of work so far. Some jobs need a few.")

const ABOUT = `Wander Jobs knows 28 tech jobs: how each is expected to grow or shrink by 2032, what others say, which of its tasks people already hand to AI, and how to get from one job to another.

To suggest a career move from a CV: read the CV yourself, call list_abilities, pick only abilities the CV proves, then call next_moves and plan_move. Never send the CV, a name or contact details to this server. It has no use for them.

These are employers' expectations and rough estimates, not predictions about one person. Say where a number comes from when you repeat it.`

const TOOLS = [
  [
    "list_jobs",
    "List the tech jobs",
    "All 28 jobs with their ids, and how much each grows or shrinks by 2032.",
    {},
    () => know.listJobs(),
  ],
  [
    "job_outlook",
    "Look up one job",
    "Everything about one tech job: jobs won and lost by 2032, the US government forecast, today's job ads, its eight main tasks and which of them people already hand to AI, and its roadmap.",
    { job: Job },
    ({ job }) => know.outlook(job),
  ],
  [
    "compare_jobs",
    "Compare jobs",
    "Puts two to five tech jobs next to each other.",
    { jobs: z.array(Job).min(2).max(5) },
    ({ jobs }) => know.compare(jobs),
  ],
  [
    "list_abilities",
    "List the abilities",
    "The 70 abilities that tech jobs are made of, with their ids. Call this before next_moves or plan_move.",
    {},
    () => know.listAbilities(),
  ],
  [
    "next_moves",
    "Suggest the next job",
    "Up to three tech jobs someone could do next, with what they already do, what is new and how long it may take. Needs their job, their abilities, or best of all both. People from outside tech are welcome: give only their abilities.",
    { job: Now, abilities: Can, years: Years },
    ({ job, abilities, years }) => know.nextMoves({ job, can: abilities, years }),
  ],
  [
    "plan_move",
    "Plan the way to a job",
    "The way to one tech job for this person: what to learn, in a good order, with a first thing to try for each.",
    { to: Job.describe("The job they want."), job: Now, abilities: Can, years: Years },
    ({ to, job, abilities, years }) => know.plan(to, { job, can: abilities, years }),
  ],
  [
    "place_outlook",
    "Look up a country",
    "What employers in one country or region expect by 2032: job churn, changing skills, hiring and AI jobs.",
    { place: z.string().min(2).max(80).describe("A country or region, in English.") },
    ({ place }) => know.place(place),
  ],
]

export function make() {
  const server = new McpServer(
    { name: "wander-jobs", title: "Wander Jobs", version: VERSION, websiteUrl: know.SITE },
    { instructions: ABOUT },
  )
  for (const [name, title, description, input, answer] of TOOLS) {
    server.registerTool(
      name,
      {
        title,
        description,
        inputSchema: z.object(input),
        annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false },
      },
      async (args) => {
        try {
          return { content: [{ type: "text", text: answer(args) }] }
        } catch (e) {
          if (e instanceof know.Unknown) return { content: [{ type: "text", text: e.message }], isError: true }
          throw e
        }
      },
    )
  }
  return server
}

const MOST = 20_000 // bytes. The longest sensible question is far shorter
const HELP = "https://github.com/sahilxkhadka/wander-jobs/blob/main/docs/AI-ASSISTANTS.md"
// Everything here is public and nobody signs in, so any page or app may ask.
const OPEN = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, DELETE, OPTIONS",
  "Access-Control-Allow-Headers":
    "Content-Type, Accept, Mcp-Method, Mcp-Name, Mcp-Protocol-Version, Mcp-Session-Id, Last-Event-ID",
  "Access-Control-Expose-Headers": "Mcp-Protocol-Version, Mcp-Session-Id",
}
// Nothing here ever changes while it runs, so there is nothing to subscribe to.
const handler = createMcpHandler(make, { maxSubscriptions: 0 })

export async function answer(request) {
  if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: OPEN })
  // Someone opened the address in a browser.
  if (request.method === "GET" && request.headers.get("accept")?.includes("text/html"))
    return Response.redirect(HELP, 302)
  let ask = request
  if (request.method === "POST") {
    const body = await request.arrayBuffer()
    if (body.byteLength > MOST) return new Response("Too long", { status: 413, headers: OPEN })
    ask = new Request(request.url, { method: "POST", headers: request.headers, body })
  }
  const r = await handler.fetch(ask)
  const headers = new Headers(r.headers)
  for (const [k, v] of Object.entries(OPEN)) headers.set(k, v)
  return new Response(r.body, { status: r.status, headers })
}
