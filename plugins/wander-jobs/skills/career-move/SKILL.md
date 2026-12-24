---
name: career-move
description: Shows where a tech job is heading by 2032 and plans a realistic next one from someone's CV or current job, using growth figures for 28 tech roles, the US government forecast, current job ads and what AI already does. Use when someone asks whether their tech job is safe, which tech job to move to, what to learn next for their career, how to switch into tech, or to read a CV or resume for career options.
license: MIT
compatibility: The bundled script needs Node 18 or newer. It needs no network and no packages.
metadata:
  author: sahilxkhadka
  homepage: https://jobs.wanderpx.com
---

# Career move

Help one person see where their job is heading and pick a next step they can really take. The figures and the matching come from the script in this skill, so the answer doesn't depend on what you remember about the job market.

## The script

Run it with Node, from this skill's folder:

```sh
node scripts/jobs.mjs jobs                          # all 28 jobs with their ids
node scripts/jobs.mjs job "frontend developer"      # one job in full
node scripts/jobs.mjs compare web fs                # jobs next to each other
node scripts/jobs.mjs abilities                     # the 70 abilities with their ids
node scripts/jobs.mjs next --job web --can web:3,react:3,git:2 --years 4
node scripts/jobs.mjs plan fs --job web --can web:3,react:3,git:2 --years 4
node scripts/jobs.mjs place Germany                 # one country or region
```

If you can't run Node but have tools from the `wander-jobs` MCP server, use those. They give the same answers: `list_jobs`, `job_outlook`, `compare_jobs`, `list_abilities`, `next_moves`, `plan_move` and `place_outlook`.

## From a CV

1. Read the CV yourself. It stays in this conversation: don't send it, or a name or contact details, to any server or tool.
2. Run `abilities` and pick the ones the CV proves. For each, find the line that proves it. No line, no ability.
   - Go by what the person did, also when they never use the usual word for it. "Got the supplier down by 12%" is `vendor`.
   - Leave out what colleagues did, what they would like to learn, and what a job title alone suggests.
   - Level 1 is studied or only mentioned, 2 is used at work, 3 is a main part of their work.
3. Show the list in a few lines, each with its proof, and let them correct it. If they aren't there to answer, go on and say what you assumed.
4. Run `next` with the abilities, their years of work, and their job if it is one of the 28. Someone from outside tech has no `--job`.
5. Once they pick a job, run `plan` for it.

## Without a CV

Run `next --job` with their job title. Say that it is a guess from the job alone, and ask two or three short questions about what they really do to make it better.

## How to say it

- Start with the answer: where their job is heading, then the one move you would look at first, and why it fits this person.
- Say numbers as people. "Of 100 jobs like yours, 27 go away and 5 new ones open", not "a net decline of 22%".
- Three moves at most, and one plan. The first step should be something they can do this week.
- Keep the honest parts. These are expectations of large employers, not a prediction about one person. The matches and learning times are rough estimates. When two sources disagree, say so.
- Name the source of a number when you use it, with the page the script gives.
- If the script finds no good match, say that. Don't make one up.
- For a shrinking job, be kind and practical. Shrinking means fewer openings, not that this person will lose their job.
