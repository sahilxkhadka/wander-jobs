import assert from "node:assert/strict"
import { execFileSync } from "node:child_process"
import fs from "node:fs"
import { test } from "node:test"
import { Client, StreamableHTTPClientTransport } from "@modelcontextprotocol/client"
import { make, OUT } from "../scripts/agent.mjs"
import { answer, VERSION } from "../server/mcp.js"
import { JOBS } from "../src/data/report.ts"

const json = (f) => JSON.parse(fs.readFileSync(f, "utf8"))
const cli = (...args) => execFileSync(process.execPath, [OUT, ...args], { encoding: "utf8", stdio: "pipe" })
const URL_ = "https://jobs.example.com/mcp"

/** Asks the real server with a real client, only without a network in between. */
async function meet(options) {
  const client = new Client({ name: "test", version: "1" }, options)
  const fetch = (url, init) => answer(new Request(url, init))
  await client.connect(new StreamableHTTPClientTransport(new URL(URL_), { fetch }))
  const ask = async (name, args = {}) => {
    const r = await client.callTool({ name, arguments: args })
    return { text: r.content[0].text, wrong: !!r.isError }
  }
  return { client, ask }
}

test("the file for AI assistants is up to date (if not: npm run agent)", async () => {
  assert.ok(fs.readFileSync(OUT, "utf8") === (await make()), "run npm run agent and commit the result")
})

for (const [era, options] of [
  ["2025", undefined],
  ["2026", { versionNegotiation: { mode: "auto" } }],
]) {
  test(`the MCP server answers clients from ${era}`, async () => {
    const { client, ask } = await meet(options)
    const { tools } = await client.listTools()
    assert.equal(tools.length, 7)
    for (const t of tools) assert.ok(t.annotations.readOnlyHint && t.description, t.name)
    assert.match((await ask("list_jobs")).text, /web: web developer, -22/)
    const abilities = [
      { id: "sql", level: 3 },
      { id: "excel", level: 3 },
      { id: "stake", level: 2 },
    ]
    const next = await ask("next_moves", { abilities, years: 4 })
    assert.match(next.text, /Closest match: BI analyst/)
    assert.match((await ask("plan_move", { to: "data scientist", abilities })).text, /They already do: SQL/)
    assert.match((await ask("place_outlook", { place: "Germany" })).text, /Report pages 147/)
    const lost = await ask("job_outlook", { job: "astronaut" })
    assert.ok(lost.wrong && lost.text.includes("web: web developer"))
    await client.close()
  })
}

test("the MCP server has no way to take a CV", async () => {
  const { client, ask } = await meet()
  const cv = "Jane Doe, jane@example.com. ".repeat(10)
  for (const args of [{ job: cv }, { abilities: [{ id: cv, level: 1 }] }]) {
    const r = await ask("next_moves", args).catch(() => ({ wrong: true }))
    assert.ok(r.wrong)
  }
  await client.close()
  const long = await answer(new Request(URL_, { method: "POST", body: "x".repeat(30_000) }))
  assert.equal(long.status, 413)
})

test("the command line knows every job, and says what went wrong", () => {
  for (const j of JOBS) assert.ok(cli("job", j.id).startsWith(`${j.one} (${j.id})`), j.id)
  assert.match(cli("next", "--job", "qa engineer"), /Now: software tester/)
  assert.match(cli("plan", "fs", "--job", "web", "--years", "3"), /full-stack/)
  for (const bad of [["job", "astronaut"], ["next"], ["next", "--can", "sql:9"], ["next", "--can", "juggling:2"]]) {
    assert.throws(
      () => cli(...bad),
      (e) => e.status === 1 && e.stderr.length > 20 && !e.stderr.includes("    at "),
    )
  }
})

test("the version is the same everywhere", () => {
  const plugin = json("plugins/wander-jobs/.claude-plugin/plugin.json")
  const all = [json("package.json").version, json("server.json").version, plugin.version]
  assert.deepEqual(all, [VERSION, VERSION, VERSION])
})
