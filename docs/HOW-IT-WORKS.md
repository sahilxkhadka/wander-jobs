# How it works

The page is one long scroll over one 3D stage. Each scene has two halves: something the crowd does (`src/world/`) and a panel with the words and controls (`src/ui/`). Scrolling picks the scene, and the crowd walks there.

The path is short on purpose. Six stops are about the visitor: start, your job, to 2032, AI at work, next job, your plan. The rest of the report comes after those, and every stop is in the menu. A visitor whose CV was read can jump straight from their job to the next one. `src/ui/stops.ts` has the order, and `src/App.tsx` puts the scenes on the page in that order. A new scene almost always belongs in the second part.

## Where things are

| Path                   | What it does                                                                                                          |
| ---------------------- | --------------------------------------------------------------------------------------------------------------------- |
| `src/data/report.ts`   | Every number from the report, with page numbers, and what it means in plain words                                     |
| `src/data/places.json` | Countries, regions and industries                                                                                     |
| `src/data/roadmaps.ts` | The roadmap.sh page for each job, and why it's the closest one for jobs without their own                             |
| `src/data/opinions.ts` | What the US forecast and today's job ads say. `hiring.json` is written by `npm run hiring`, once a week               |
| `src/data/tasks.ts`    | The eight main tasks of each job in plain words. `tasks.json` is written by `npm run tasks`                           |
| `src/state.ts`         | What the visitor has chosen, and where they are on the page                                                           |
| `src/world/stage.ts`   | Camera, light, touch, and drawing less on slow machines                                                               |
| `src/world/crowd.ts`   | How the people move                                                                                                   |
| `src/world/people.ts`  | What the people look like                                                                                             |
| `src/world/scenes.ts`  | What the crowd does in each scene. `agree.ts`, `tasks.ts` and `move.ts` have one scene each, and `globe.ts` the globe |
| `src/world/all.ts`     | Every scene in one list                                                                                               |
| `src/ui/panels.tsx`    | The words and controls for each scene. `agree.tsx`, `tasks.tsx` and `move.tsx` go with the scenes of the same name    |
| `src/ui/stops.ts`      | The stops, their names and their order. `path.tsx` draws the line at the bottom, the menu and the sources             |
| `src/ui/kit.tsx`       | Shared pieces: speech bubbles, headlines, and pins that follow a point in 3D                                          |
| `src/ui/share.tsx`     | The window for sharing a result. `picture.ts` draws the picture, using `Stage.photo()` for the crowd                  |
| `src/cv/`              | Reading a CV, see below                                                                                               |
| `api/`, `server/`      | The two parts that run on a server: the closer look at a CV, and the MCP server                                       |
| `src/agent/`           | What AI assistants are told. `npm run agent` packs it into one file                                                   |
| `plugins/`             | The skill and the Claude Code plugin, with that file inside                                                           |
| `scripts/`             | Building the CV reader, the file for AI assistants, the licence list and the map data, and looking for keys           |
| `tests/`               | Checks for the CV reader and the data, with made-up CVs and other documents in `tests/fixtures/`                      |

## Reading a CV

This all runs in the visitor's browser, in a worker beside the page so the crowd keeps moving.

1. **Get the text.** `files.ts` and `pdf.ts` read PDF, Word, OpenDocument, RTF and plain text.
2. **Is it a CV?** `kind.ts` answers "cv", "maybe" (the visitor is asked) or "no", and says what the file looks like instead. Its weights were fitted on 1,800 real CVs and 2,900 other documents from public collections, none of which are in this repository. On 5,500 more that it had not seen, none of the 3,422 other documents got through and 2,092 of the 2,099 CVs did.
3. **What can this person do?** `read.ts` finds job titles, dates, and the lines that prove each ability. `brain.ts` catches abilities said in other words, using word meanings from the open model potion-base-8M cut down to 1.4 MB (`public/cv/meanings.json`).
4. **Where could they go?** `match.ts` compares the person with every job, turns what's missing into months of learning, and picks up to three moves: the closest match, one that's growing fast, and the boldest jump.

`know.ts` is the hand-written heart of it: 70 abilities, what each of the 28 jobs is made of, how long an ability takes to learn, a first thing to do for each, and the words that prove it. **To change the advice, change that file.** Then run `npm run people` to see what each made-up person would be told.

Only what was found is remembered, not the CV's words, and only in the browser's local storage. The headers in `vercel.json` let the page talk to nothing but its own address, so a browser would block a CV from being sent anywhere else.

It works best with CVs in English. Scans, photos, locked PDFs and old `.doc` files can't be read, and the page says so.

## A closer look

The reader in the browser knows words and short phrases. "Got the supplier down by 12%" is easy for a person and hard for it. So a visitor can ask for a second reading by a language model, and only then does any text leave the browser.

1. `src/cv/hide.ts` takes out the name, contact details and personal details it can spot. The visitor sees the rest, can change it, and says yes or no.
2. `api/read.js` passes it to an open model on [Cloudflare Workers AI](https://developers.cloudflare.com/workers-ai/). It stores and logs nothing, and allows five readings an hour per visitor.
3. The model picks from the 70 abilities and has to copy a few words from the line that proves each one. `server/ask.js` drops every answer whose words aren't really in the CV.
4. `src/cv/careful.ts` adds this to what the browser found. Which jobs fit is still worked out by `match.ts`, so the model can't invent a career.

When the free allowance for the day is used up, or anything goes wrong, the first reading stays.

It is off until these are set, on Vercel under Settings, Environment Variables:

| Name                    | What it is                                                                  |
| ----------------------- | --------------------------------------------------------------------------- |
| `CLOUDFLARE_ACCOUNT_ID` | The account ID, on the Workers AI page under "Use REST API"                 |
| `CLOUDFLARE_API_TOKEN`  | A Workers AI token, made on the same page                                   |
| `CV_MODEL`              | Optional: another model. The first of `MODELS` in `server/ask.js` otherwise |

`npm run exam` measures how many abilities a reader finds in 20 made-up CVs, and how many it gets wrong. `npm run exam -- --ask` runs the language model as well, with the same two settings, and `--all` runs every model we compared. On 24 December 2026:

| Reader                           | Found of 62 | Wrong          | Right job in the top three of 12 |
| -------------------------------- | ----------- | -------------- | -------------------------------- |
| In the browser                   | 35 (56%)    | 7 of 51 (14%)  | 10                               |
| With Gemma 4 26B, the one we use | 56 (90%)    | 11 of 84 (13%) | 12                               |
| With Qwen 3.8 27B                | 55 (89%)    | 6 of 72 (8%)   | 12                               |

Qwen made fewer mistakes, but one CV costs about six times as much of the free daily allowance. The CVs are short and written for this test, so real ones will do differently.

## For AI assistants

[AI-ASSISTANTS.md](AI-ASSISTANTS.md) is the guide for people who use it. Behind it:

- `src/agent/answers.ts` turns the site's data and `match.ts` into plain text. An assistant and the site can't disagree, because they run the same code.
- `src/agent/cli.ts` is the command line around it. `npm run agent` packs both into `jobs.mjs`, one file without packages. It is committed, so the skill works straight from GitHub. A test fails when it's out of date, and the weekly job ads update rebuilds it.
- `server/mcp.js` offers the same answers as MCP tools, and `api/mcp.js` with a line in `vercel.json` puts them at `/mcp`. It keeps no sessions, and works with clients from before and after the 2026 change to MCP.
- The tools take ids from fixed lists and short names, and there is no field a CV would fit in. Keep it that way.

`server.json` describes the server for the [MCP registry](https://registry.modelcontextprotocol.io). To list a new version, change the version in `package.json`, `server.json`, `plugin.json` and `server/mcp.js` (a test checks that they match), and run the "MCP registry" workflow once the site is live.

## Keys

The only keys are the two Cloudflare settings above. They live in Vercel and in GitHub's secrets, never in a file. `npm run keys` looks for anything shaped like a key in the repository, and `npm run build` ends by looking for the real values in the finished site. Vercel has them while it builds, so a key in the page stops the site from going live.

## The other sources

`npm run hiring` fetches the job ads of six countries and keeps two numbers for each kind of work: now, and a year ago. A workflow runs it every Friday, checks the site and saves the result, which puts it live.

`npm run tasks` takes the eight tasks that people in a job rate as most important, and looks up whether the Anthropic Economic Index saw any use for them. Anthropic only counts a task when there is enough work-related use, so "no robot" means "not seen much", not "impossible". Tasks too new for that index to know are left out. Run it by hand when either source has a new release. A test fails until every new task has its plain words.

## The globe

Zooming in doesn't make the ball bigger. It spreads the map over the ball like a magnifying glass, so the globe never covers the words. `spread()` in `src/world/globe.ts` does this for the people and the taps, and the shader does the same for the map. When the globe comes to rest close up, a sharper map of the part in front is painted. On a touch screen, a tap where several countries sit under one finger zooms in instead of guessing.

## Slow machines

`stage.ts` has four levels of detail (`LEVELS`). The page starts on one that suits the machine and steps down when frames take too long. As a last resort it only draws while something is happening, and without 3D at all the words still work. The whole crowd is 110,000 to 160,000 triangles a frame, shadows included, so keep new shapes simple.

Visitors who ask their system for less motion get a crowd that is simply there, instead of one that walks.

## Screen shapes

There are two layouts. Wide windows, and phones held sideways from 560 px across, get the words beside the crowd. Everything else gets them above it. The rule is written twice, in `src/state.ts` and `src/index.css`, and both must match. The `short:` classes are for screens with hardly any height.

## The build

`npm run build` writes everything to `dist/`:

- `index.html` is the whole page in one file, and works on its own.
- `cv/` only loads when someone wants to use a CV, so it must sit next to the page.
- `licences.txt` lists the open source work inside. `THIRD-PARTY.txt` is a copy of it.
- `thumb.jpg` is the picture in link previews. Previews need the site's full address, which Vercel fills in by itself. Elsewhere, set `SITE_URL`.
