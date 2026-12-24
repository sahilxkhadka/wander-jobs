// Writes dist/licences.txt: who made the open source parts, and on what terms.
import fs from "node:fs"
const HERE = [
  [
    "Job ads by kind of work, as numbers per 100 in February 2020, from Indeed Hiring Lab",
    "https://github.com/hiring-lab/job_postings_tracker",
    "CC BY 4.0, https://creativecommons.org/licenses/by/4.0/",
    "Only a few of the figures are used, rounded to whole numbers.",
  ],
  [
    "O*NET 31.1 Database, what people do in each job",
    "https://www.onetcenter.org/database.html",
    "CC BY 4.0, https://creativecommons.org/licenses/by/4.0/",
    "This site includes information from the O*NET 31.1 Database by the U.S. Department of Labor, Employment and Training Administration (USDOL/ETA). Used under the CC BY 4.0 license. O*NET® is a trademark of USDOL/ETA. The tasks were shortened and put in other words. USDOL/ETA has not approved, endorsed, or tested these modifications.",
  ],
  [
    "Anthropic Economic Index, labor market impacts, December 2026",
    "https://huggingface.co/datasets/Anthropic/EconomicIndex",
    "CC BY, https://creativecommons.org/licenses/by/4.0/",
    "Only used to tell whether a task had any use.",
  ],
  [
    "potion-base-8M, the language model that reads a CV (a smaller copy, cut to the words a CV needs)",
    "https://huggingface.co/minishlab/potion-base-8M",
    "MIT",
    "Copyright (c) 2024 Thomas van Dongen",
  ],
  [
    "shadcn/ui, buttons, dialogs and the search box",
    "https://github.com/shadcn-ui/ui",
    "MIT",
    "Copyright (c) 2023 shadcn",
  ],
  ["Magic UI, animated text and buttons", "https://github.com/magicuidesign/magicui", "MIT", "Copyright (c) Magic UI"],
  [
    "world-atlas, country shapes from Natural Earth",
    "https://github.com/topojson/world-atlas",
    "ISC",
    "Copyright 2013-2019 Michael Bostock",
  ],
  [
    "world-countries, country names and regions",
    "https://github.com/mledoze/countries",
    "ODbL 1.0",
    "Copyright Mohammed Le Doze and contributors",
  ],
  [
    "countries-and-timezones, which country a time zone is in",
    "https://github.com/manuelmhtr/countries-and-timezones",
    "MIT",
    "Copyright (c) 2020 Manuel de la Torre",
  ],
]
const at = (d) => `node_modules/${d}/`
const read = (f) => JSON.parse(fs.readFileSync(f, "utf8"))
const rule = "\n" + "-".repeat(72) + "\n"
const same = new Map()
const out = []
for (const d of Object.keys(read("package.json").dependencies)) {
  if (d.startsWith("@types/")) continue
  const p = read(at(d) + "package.json")
  const f = fs.readdirSync(at(d)).find((x) => /^licen[cs]e/i.test(x))
  const text = f ? fs.readFileSync(at(d) + f, "utf8").trim() : "Terms: https://gsap.com/standard-license"
  const long = text.length > 9000 ? /Apache License/.test(text) : false
  const seen = long && same.get("apache")
  if (long && !seen) same.set("apache", d)
  out.push(`${d} ${p.version}\n${p.license}\n\n${seen ? `The full text is the same as for ${seen}, above.` : text}`)
}
const MIT =
  'MIT: Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions: The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software. THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.'
fs.writeFileSync(
  "dist/licences.txt",
  [
    "This page is built with the open source work below. Thank you to everyone who made it.",
    ...HERE.map((x) => x.join("\n")),
    MIT,
    ...out,
  ].join("\n" + rule + "\n") + "\n",
)
