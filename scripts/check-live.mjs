// Asks the MCP server that is online a few questions, the way an assistant would.
//   npm run live                                  jobs.wanderpx.com
//   npm run live -- http://localhost:3000/mcp     your own
import assert from "node:assert/strict"
import { Client, StreamableHTTPClientTransport } from "@modelcontextprotocol/client"

const at = process.argv[2] ?? "https://jobs.wanderpx.com/mcp"
for (const mode of ["legacy", "auto"]) {
  const client = new Client({ name: "wander-jobs-check", version: "1" }, { versionNegotiation: { mode } })
  await client.connect(new StreamableHTTPClientTransport(new URL(at)))
  const { tools } = await client.listTools()
  const r = await client.callTool({ name: "next_moves", arguments: { job: "web developer" } })
  assert.match(r.content[0].text, /Closest match/)
  console.log(`${at} answers ${mode === "legacy" ? "older" : "new"} clients, with ${tools.length} tools`)
  await client.close()
}
