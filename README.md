<div align="center">

# Wander Jobs

**See what happens to your tech job by 2032, acted out by 100 little people.**

### [jobs.wanderpx.com](https://jobs.wanderpx.com)

[![The crowd forms the number 2032, holds up job signs, loses 10 people and gains 18, sits down at desks with robots, lines up by someone's CV and jumps along a five-step plan](docs/demo.webp)](https://jobs.wanderpx.com)

[![Check](https://github.com/sahilxkhadka/wander-jobs/actions/workflows/check.yml/badge.svg)](https://github.com/sahilxkhadka/wander-jobs/actions/workflows/check.yml)
[![MIT licence](https://img.shields.io/badge/licence-MIT-ff4f2e)](LICENSE)
[![MCP server](https://img.shields.io/badge/MCP-server-8a3ffc)](docs/AI-ASSISTANTS.md#the-mcp-server)
[![Agent skill](https://img.shields.io/badge/agent-skill-8a3ffc)](docs/AI-ASSISTANTS.md#the-skill-in-other-assistants)
[![Pull requests welcome](https://img.shields.io/badge/pull_requests-welcome-2a49f5)](CONTRIBUTING.md)

</div>

The World Economic Forum's Future of Jobs Report 2027 is 345 pages long, and most of it isn't about people who work in tech. Wander Jobs is the part that is, next to a US government forecast, today's job ads and what people already hand to AI. No charts and no dashboards: a crowd acts out every number, and **the one in yellow is you**.

Drop your CV and you get up to three jobs you could do next, each with a five-step plan and a link to its roadmap on [roadmap.sh](https://roadmap.sh). Behind them the whole crowd lines up by how long it would take you to learn each job. No CV at hand? Pick your job and it works from that.

**Your CV is read in your browser, and nothing is sent unless you say yes.** There is no account and no tracking. If you ask for a closer look, you see the exact text first, without your name and contact details, and an open AI model reads it once. [More on privacy](PRIVACY.md).

|                                                                                                                               |                                                                                                                          |
| ----------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------ |
| ![28 people holding up job signs](docs/signs.jpg) **Find your job** in the crowd                                              | ![A sun at the end of its path, and a crowd of 108](docs/years.jpg) **Drag the sun** to 2032                             |
| ![People at eight desks, six of them with a robot next to them](docs/tasks.jpg) **See which tasks** people already hand to AI | ![Jobs lined up by months of learning, three of them marked](docs/cv.jpg) **Drop your CV** and see who you could be next |
| ![Five stepping stones leading to 2032](docs/plan.jpg) **Walk the plan**, five steps to that job                              | ![Little people standing on a globe turned to Germany](docs/world.jpg) **Spin the world** to your country                |

## Ask your AI assistant

"Read my CV and tell me where my job is heading." Claude, Cursor, Copilot, Codex and others can use everything Wander Jobs knows. It's free and needs no key.

**Claude Code**, with the skill and the MCP server in one plugin:

```
/plugin install wander-jobs --marketplace sahilxkhadka/wander-jobs
```

**Any assistant that supports skills:**

```sh
npx skills add sahilxkhadka/wander-jobs
```

**Any app that speaks MCP:** connect it to `https://jobs.wanderpx.com/mcp`.

Your assistant reads the CV itself and passes on only which abilities it saw, never the CV. [How to set it up, and what you can ask](docs/AI-ASSISTANTS.md).

## Run it

You need [Node](https://nodejs.org) 22.18 or newer.

```sh
git clone https://github.com/sahilxkhadka/wander-jobs.git
cd wander-jobs
npm install
npm run dev
```

There is nothing else to set up: no keys, no database, no `.env` file. The closer look at a CV is the one extra that needs a free account, see [how it works](docs/HOW-IT-WORKS.md#a-closer-look).

## Put your own copy online

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2Fsahilxkhadka%2Fwander-jobs)

The build is a folder of plain files, so any other host works too. Run `SITE_URL=https://example.com npm run build` and upload `dist/`. The address is only used for link previews.

## Help build it

You don't need to know 3D to help. Some of the most useful changes are a single line: a skill the CV reader doesn't know yet, a better roadmap for a job, or a sentence that could be clearer. [CONTRIBUTING.md](CONTRIBUTING.md) has short recipes for those, and a list of good places to start.

- Something broken, or a CV read wrong? [Open an issue](https://github.com/sahilxkhadka/wander-jobs/issues/new/choose).
- A question or a rough idea? [Start a discussion](https://github.com/sahilxkhadka/wander-jobs/discussions).
- Curious how a CV gets read inside the browser, or how the crowd runs on a slow laptop? Read [how it works](docs/HOW-IT-WORKS.md).
- Want to know what changed? See [what's new](CHANGELOG.md).

If the site helped you, a star helps other people find it.

## Made with

[React](https://react.dev), [Three.js](https://threejs.org), [GSAP](https://gsap.com), [shadcn/ui](https://ui.shadcn.com), [Magic UI](https://magicui.design), [Tailwind CSS](https://tailwindcss.com) and [Vite](https://vite.dev). CVs are read with [PDF.js](https://mozilla.github.io/pdf.js/) and a small copy of the open model [potion-base-8M](https://huggingface.co/minishlab/potion-base-8M).

## Where the numbers come from

Most numbers are from the World Economic Forum's [Future of Jobs Report 2027](https://www.weforum.org/reports/the-future-of-jobs-report-2027/), with the page number next to them. The job counts were measured from a chart on page 24 that prints no numbers, so allow about one either way. The matches, the months of learning and the plans are this project's own estimates, not the report's.

Two scenes put other sources next to the report:

- **Does everyone agree?** The US forecast is from the Bureau of Labor Statistics, [Employment Projections 2025 to 2035](https://www.bls.gov/emp/tables/emp-by-detailed-occupation.htm). Job ads are from the [Indeed Hiring Lab](https://github.com/hiring-lab/job_postings_tracker) and refresh themselves every week. 100 is February 2020.
- **What does AI already do?** The eight main tasks of each job are from the [O\*NET 31.1 Database](https://www.onetcenter.org/database.html), in our own words. Which of them people hand to an AI is from the [Anthropic Economic Index](https://huggingface.co/datasets/Anthropic/EconomicIndex). That covers one product, Claude, in August and November 2025, so the real number can be higher.

Both US sources use their own list of jobs. Where a job isn't on it, or has no AI figures, the site uses the closest one and says so.

This is an independent project. It isn't connected to the World Economic Forum, roadmap.sh or any of the sources above.

## Licence

The code is under the [MIT licence](LICENSE): use it, change it and share it. Some things in here have their own terms:

- The report belongs to the World Economic Forum. Only its figures are used here, in our own words.
- The job ad figures in `src/data/hiring.json` are by Indeed Hiring Lab, under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).
- This project includes information from the O\*NET 31.1 Database by the U.S. Department of Labor, Employment and Training Administration (USDOL/ETA). Used under the [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) license. O\*NET® is a trademark of USDOL/ETA. The tasks were shortened and put in other words. USDOL/ETA has not approved, endorsed, or tested these modifications.
- The Anthropic Economic Index is by Anthropic, under CC BY.
- The country names and regions in `src/data/geo.json` come from [world-countries](https://github.com/mledoze/countries), under the ODbL.
- GSAP is free to use, under [its own licence](https://gsap.com/standard-license).

[THIRD-PARTY.txt](THIRD-PARTY.txt) lists all the open source work this is built with. Thank you to everyone who made it.
