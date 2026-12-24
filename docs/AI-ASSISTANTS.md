# Use it from your AI assistant

Ask Claude, Cursor, Copilot, Codex or any other assistant things like:

- "I'm a QA engineer with four years behind me. Where is my job heading, and what could I do next?"
- "Read my CV in `cv.pdf` and suggest three moves. Then plan the way to the closest one."
- "Compare data engineer and DevOps engineer. Which one do people already hand to AI more?"
- "What do employers in Germany expect by 2032?"

The assistant gets the same numbers, matches and plans as [the site](https://jobs.wanderpx.com). It's free, there is nothing to sign up for, and there are two ways in: a **skill**, which teaches an assistant how to do this well and works offline, and an **MCP server**, which any app that speaks MCP can connect to.

## Your CV stays with your assistant

Neither way in accepts a CV. The assistant you already use reads it, picks what it proves from a fixed list of 70 abilities, and passes on only those, such as `sql, level 3`. The skill does the rest on your own computer. The MCP server gets job names, ability names, years of work and country names, and its code stores and logs none of them. More in [PRIVACY.md](../PRIVACY.md).

## Claude Code

The plugin has both the skill and the MCP server. In Claude Code:

```
/plugin install wander-jobs --marketplace sahilxkhadka/wander-jobs
```

Then ask, or start with `/wander-jobs:career-move`.

## The skill, in other assistants

It follows the open [Agent Skills](https://agentskills.io) format, so the [skills](https://github.com/vercel-labs/skills) tool can put it into most coding assistants:

```sh
npx skills add sahilxkhadka/wander-jobs
```

Or copy the folder [`career-move`](../plugins/wander-jobs/skills/career-move) to where your assistant keeps its skills. The script inside needs [Node](https://nodejs.org) 18 or newer and nothing else.

## The MCP server

The address is `https://jobs.wanderpx.com/mcp`. It speaks Streamable HTTP and needs no key.

| App         | How                                                                                                                   |
| ----------- | --------------------------------------------------------------------------------------------------------------------- |
| Claude Code | `claude mcp add --transport http wander-jobs https://jobs.wanderpx.com/mcp`                                           |
| Claude      | Add a custom connector in the settings, with the address above                                                        |
| Codex       | `codex mcp add wander-jobs --url https://jobs.wanderpx.com/mcp`                                                       |
| Cursor      | In `~/.cursor/mcp.json`: `{ "mcpServers": { "wander-jobs": { "url": "https://jobs.wanderpx.com/mcp" } } }`            |
| VS Code     | In `.vscode/mcp.json`: `{ "servers": { "wander-jobs": { "type": "http", "url": "https://jobs.wanderpx.com/mcp" } } }` |

| Tool             | What it answers                                                                          |
| ---------------- | ---------------------------------------------------------------------------------------- |
| `list_jobs`      | The 28 jobs, and how much each grows or shrinks by 2032                                  |
| `job_outlook`    | One job: growth, the US forecast, today's job ads, what AI already does, and its roadmap |
| `compare_jobs`   | Two to five jobs next to each other                                                      |
| `list_abilities` | The 70 abilities that jobs are made of                                                   |
| `next_moves`     | Up to three jobs someone could do next, from their job, their abilities or both          |
| `plan_move`      | What to learn for one job, in a good order, with a first thing to try for each           |
| `place_outlook`  | What employers in one of 55 countries, or one of 9 regions, expect                       |

They only read, and every answer ends with its sources.

## The command line

```sh
git clone https://github.com/sahilxkhadka/wander-jobs.git
cd wander-jobs/plugins/wander-jobs/skills/career-move
node scripts/jobs.mjs next --job "web developer"
```

Run it without anything after `jobs.mjs` to see all it can do.

## How it's built

`src/agent/answers.ts` writes the answers, from the same data and the same matching code as the site. `npm run agent` packs it into one file, `jobs.mjs`, which the skill runs and `server/mcp.js` imports. A test fails when that file is out of date. `npm run live` asks the server that is online a few questions, and `npm run live -- http://localhost:3000/mcp` asks your own.

Your own copy of the site on Vercel has the MCP server too, at `/mcp`.
