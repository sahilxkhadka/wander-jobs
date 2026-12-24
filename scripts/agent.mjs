// Builds the one file AI assistants use: everything the site knows, with no packages to install.
// The skill runs it as a command, and api/mcp.js imports it. It is kept in the repository so both work straight from GitHub.
import fs from "node:fs"
import { build } from "vite"

export const OUT = "plugins/wander-jobs/skills/career-move/scripts/jobs.mjs"
const TOP = `#!/usr/bin/env node
// Made by "npm run agent" from src/agent/, src/cv/ and src/data/ in https://github.com/sahilxkhadka/wander-jobs.
// Don't change it here. The code is MIT licensed, the figures have their own sources: see the end of every answer.
`
// Only runs as a command when it is started as one, not when it is imported.
const END = `
import { existsSync, realpathSync } from "node:fs"
import { fileURLToPath } from "node:url"
const started = process.argv[1]
if (started && existsSync(started) && realpathSync(started) === fileURLToPath(import.meta.url)) {
  try {
    console.log(run(process.argv.slice(2)))
  } catch (e) {
    if (!(e instanceof Unknown)) throw e
    console.error(e.message)
    process.exitCode = 1
  }
}
`

/** The code of the file, as it should be. */
export async function make() {
  const [{ output }] = await build({
    configFile: false,
    logLevel: "warn",
    publicDir: false,
    build: {
      write: false,
      minify: false,
      target: "node18",
      lib: { entry: "src/agent/cli.ts", formats: ["es"], fileName: () => "jobs.mjs" },
    },
  })
  return TOP + output[0].code + END
}

if (import.meta.main) {
  fs.writeFileSync(OUT, await make())
  console.log(`${OUT}, ${Math.round(fs.statSync(OUT).size / 1024)} KB`)
}
