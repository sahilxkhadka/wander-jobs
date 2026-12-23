// The texts in fixtures/. Each starts with "=== name | job", where job is the one the person really has,
// or "-" when it isn't one of the site's jobs. All the people and companies are made up.
import fs from "node:fs"
export const read = (file) =>
  fs
    .readFileSync(new URL(`./fixtures/${file}.txt`, import.meta.url), "utf8")
    .split(/^=== /m)
    .slice(1)
    .map((part) => {
      const end = part.indexOf("\n")
      const [name, job] = part.slice(0, end).trim().split(" | ")
      return { name, job, text: part.slice(end + 1) }
    })
export const model = JSON.parse(fs.readFileSync(new URL("../public/cv/meanings.json", import.meta.url), "utf8"))
