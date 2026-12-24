# Privacy

Wander Jobs has no accounts, no analytics and no ads. This is what happens to what you give it.

**On the site.** Your CV is read inside your browser. What was found in it, your job and your steps are remembered in your browser only, never the CV's words, and "Forget my CV" removes the CV part.

**If you ask for a closer look at your CV.** You see the exact text first, without the name and contact details the page could spot, and you can change it. Only after "Yes, send it" does it go through our server to an open AI model on Cloudflare Workers AI. Our code doesn't store or log it. Cloudflare has [its own page on what it does with it](https://developers.cloudflare.com/workers-ai/platform/privacy/).

**If you use the MCP server.** It gets the job names, ability names, years of work and country names that your assistant sends. It has no field for a CV, and its code stores and logs nothing. Your assistant's own maker has its own rules for what you tell it.

**If you use the skill or the command line.** Everything runs on your computer, and the script never goes online.

**The host.** The site and the MCP server run on [Vercel](https://vercel.com/legal/privacy-policy), which, like any web host, sees technical details of each visit, such as your IP address.

Found something that doesn't match this? Please [report it privately](https://github.com/sahilxkhadka/wander-jobs/security/advisories/new). Other questions are welcome in [Discussions](https://github.com/sahilxkhadka/wander-jobs/discussions).
