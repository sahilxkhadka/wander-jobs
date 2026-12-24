# Security and privacy

The site has one promise that matters more than the rest: **nothing from a CV leaves the visitor's browser unless they say yes to the exact text**. If you find any way around that, or any other security problem, please don't open a public issue. [Send a private report](https://github.com/sahilxkhadka/wander-jobs/security/advisories/new) instead, with the steps to see it happen.

Fixes go to the `main` branch, which is what the live site runs. Older versions don't get fixes.

## How the promise is kept

- CVs are read by code in `src/cv/`, inside the page. There is no account and no analytics.
- The one exception is the closer look. The visitor sees the text, without the name and contact details the page could spot, can change it, and has to press "Yes, send it". It goes through `api/read.js` to an open model on Cloudflare Workers AI. The function doesn't store or log it, and Cloudflare [says it doesn't keep it or train on it](https://developers.cloudflare.com/workers-ai/platform/privacy/).
- The headers in `vercel.json` only let the page talk to its own address, so a browser blocks everything else. If you host the site somewhere else, send the same headers.
- The MCP server has no field for a CV. It takes ids from fixed lists and short names, and stores and logs nothing.
- The build fails when a key ends up in the finished site, see `scripts/check-keys.mjs`.
- What the page remembers (your job, stickers, steps and what it read in your CV) stays in the browser's local storage. "Forget my CV" removes the CV part.
