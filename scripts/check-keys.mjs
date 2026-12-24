// Stops the build when a key ended up in a file that everyone can see. It never prints the key itself.
//   node scripts/check-keys.mjs         every file in the repository
//   node scripts/check-keys.mjs dist    the finished site, at the end of npm run build
// On Vercel the real keys are there while it builds, so this looks for exactly those.
import { execFileSync } from "node:child_process"
import fs from "node:fs"

const SHAPES = {
  "a Cloudflare token": /\bcf[a-z]{1,3}_[\w-]{30,}/,
  "a GitHub token": /\b(gh[pousr]_[A-Za-z0-9]{30,}|github_pat_\w{40,})/,
  "an AWS key": /\bAKIA[0-9A-Z]{16}\b/,
  "a Google key": /\bAIza[\w-]{35}/,
  "a private key": /-----BEGIN [A-Z ]*PRIVATE KEY-----/,
  "a key in a request": /Bearer [\w-]{30,}/,
  "an account in an address": /accounts\/[0-9a-f]{32}\b/,
}

/** What is wrong with a text: names of keys, never their values. */
export function keysIn(text, env = process.env) {
  const mine = Object.entries(env).filter(
    ([name, value]) => /TOKEN|SECRET|PASSWORD|API_KEY|ACCOUNT_ID/.test(name) && value?.length >= 16,
  )
  return [
    ...mine.filter(([, value]) => text.includes(value)).map(([name]) => `the value of ${name}`),
    ...Object.entries(SHAPES)
      .filter(([, shape]) => shape.test(text))
      .map(([name]) => name),
  ]
}

if (import.meta.main) {
  const dir = process.argv[2]
  const files = dir
    ? fs
        .readdirSync(dir, { recursive: true, withFileTypes: true })
        .filter((f) => f.isFile())
        .map((f) => `${f.parentPath}/${f.name}`)
    : execFileSync("git", ["ls-files", "-co", "--exclude-standard", "-z"], { encoding: "utf8" })
        .split("\0")
        .filter((f) => f && fs.existsSync(f))
  const bad = files.flatMap((f) => keysIn(fs.readFileSync(f, "latin1")).map((what) => `${f} contains ${what}`))
  if (bad.length) {
    console.error(`${bad.join("\n")}\n\nTake it out, and make a new key: the old one may have been seen.`)
    process.exit(1)
  }
  console.log(`No keys in ${files.length} files.`)
}
