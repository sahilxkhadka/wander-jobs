# For AI coding assistants working on this repository

Read [CONTRIBUTING.md](CONTRIBUTING.md) for what we care about and [docs/HOW-IT-WORKS.md](docs/HOW-IT-WORKS.md) for where everything is. The short version:

- Node 22.18 or newer. `npm install`, then `npm run dev` for the site.
- `npm run check` is what GitHub runs: formatting, lint, types, keys and tests. It must pass. `npm run format` fixes the formatting.
- After changing anything in `src/agent/`, `src/cv/` or `src/data/`, run `npm run agent` and commit the file it writes. Never edit `plugins/wander-jobs/skills/career-move/scripts/jobs.mjs` by hand.

Rules that aren't up for debate:

- No text from a CV leaves the browser without the visitor's yes to the exact text. Don't log it, keep it, or add tracking. MCP tools never take CV text.
- No real CVs or personal details in code, tests, issues or commits. Make people up and use example.com.
- No keys in files. Settings are named in `docs/HOW-IT-WORKS.md`, their values never appear in the repository.
- Never copy sentences from the World Economic Forum report. Use its figures with a page number, in our own words. Our own estimates say they are ours.

Words on the site and in answers: short sentences, no report language, and numbers as people ("10 of the 100 go away and 18 new ones open").

A new scene has to run on an old laptop and work on a phone, also held sideways. Before a chart or a card, think of something the crowd could do.
