# Help build Wander Jobs

Thank you for being here. You don't need to know 3D, and you don't need to ask before sending a small fix. For a bigger change, [open an issue](https://github.com/sahilxkhadka/wander-jobs/issues/new/choose) first so nobody does the work twice.

## Get started

You need Node 22.18 or newer.

```sh
npm install
npm run dev      # the site, updating as you type
npm run check    # formatting, code mistakes, types, keys and tests. The same thing GitHub runs
npm run format   # fixes the formatting for you
npm run hiring   # fetches today's job ad figures. GitHub does this once a week
npm run agent    # rebuilds the file AI assistants use, after a change to the data or the matching
npm run people   # what each made-up person would be told about their CV
```

[How it works](docs/HOW-IT-WORKS.md) explains where everything is. If you work with an AI coding assistant, [AGENTS.md](AGENTS.md) tells it the rules.

## Small changes with a recipe

**Teach the CV reader a new word.** Find the ability in `ABILITIES` in `src/cv/know.ts` and add the word to its list. The comment at the top of the list explains the signs like `!` and `*`. Then run `npm run people`, and `npm run agent` so AI assistants learn it too.

**Point a job to a better roadmap.** Change its line in `src/data/roadmaps.ts`. Jobs without a roadmap of their own also need a short reason why this one is close. `npm run links` checks that every page still exists.

**Fix a CV that was read wrong.** Add a made-up CV with the same problem to `tests/fixtures/people.txt`, watch `npm test` fail, then fix it in `src/cv/`. If another kind of document was taken for a CV, add one like it to `tests/fixtures/not-cvs.txt`.

**Say a task better.** The eight tasks of each job are in `src/data/tasks.ts`, a short name and a sentence each. Keep the meaning of the original, which `npm run tasks` prints.

**Improve what AI assistants say.** The answers are in `src/agent/answers.ts`, and the instructions for a good career talk are in `plugins/wander-jobs/skills/career-move/SKILL.md`. Try your change with a real assistant and tell us what it said before and after.

**Make a sentence clearer.** The words are in `src/ui/` and `src/data/report.ts`.

## Good places to start

- CVs in other languages. The reader works best in English, and `src/cv/kind.ts` and `src/cv/know.ts` are where that changes.
- The 15 jobs that only have a "closest" roadmap.
- Trying the MCP server or the skill in an assistant we haven't named in [the guide](docs/AI-ASSISTANTS.md), and adding how to set it up.
- Trying the site on a real, cheap phone and telling us how it feels.
- Trying it with a screen reader, or with only a keyboard.
- Small phones held sideways, where some labels in the last scene sit very close together.
- Translating the site. The words are still mixed in with the code, so pulling them out comes first.

## What we care about

- **Nothing from a CV leaves the browser without a yes.** The visitor sees the exact text first. Nothing may log it, keep it or add tracking. This one isn't up for debate.
- **No real CVs in the repository**, in issues or in tests. Make people up, and use example.com for their addresses.
- **Say numbers as people.** "10 of the 100 go away and 18 new ones open", not "a net growth rate of 8%". Short sentences, no report language.
- **Show where a number comes from.** Figures from the report get a page number. Our own estimates say they are ours. Don't copy sentences from the report.
- **The crowd does the talking.** Before adding a chart, a card or a tab, think of something 100 people could do instead.
- **It has to run on an old laptop.** Look at your change on a slow machine, or with the CPU slowed down in your browser's developer tools.

## Send it

1. Fork the repository and make a branch.
2. Run `npm run check`.
3. Open a pull request. Say what changes for a visitor, and add a picture if it's something you can see.

By sending a change you agree to share it under the [MIT licence](LICENSE), and to follow the [code of conduct](CODE_OF_CONDUCT.md).
