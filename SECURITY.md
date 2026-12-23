# Security and privacy

The site has one promise that matters more than the rest: **a CV never leaves the visitor's browser**. If you find any way around that, or any other security problem, please don't open a public issue. [Send a private report](https://github.com/sahilxkhadka/wander-jobs/security/advisories/new) instead, with the steps to see it happen.

Fixes go to the `main` branch, which is what the live site runs. Older versions don't get fixes.

## How the promise is kept

- CVs are read by code in `src/cv/`, inside the page. There is no server, no account and no analytics.
- The headers in `vercel.json` only let the page talk to its own address, so a browser blocks everything else. If you host the site somewhere else, send the same headers.
- What the page remembers (your job, stickers, steps and what it read in your CV) stays in the browser's local storage. "Forget my CV" removes the CV part.
