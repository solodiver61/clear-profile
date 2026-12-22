# Clear Profile

A free web page that asks about 15 questions and writes instruction files for AI tools: CLAUDE.md, AGENTS.md, GEMINI.md, ChatGPT custom instructions and Claude's instructions. By Answer 42.

Use it at [answer42.co.nz/tools/clear-profile](https://answer42.co.nz/tools/clear-profile/) or [answer42.co.za/tools/clear-profile](https://answer42.co.za/tools/clear-profile/).

- No account, no server, no AI. Fixed rules only, all in `src/engine.js`.
- No network requests after the page loads. A content security policy in the page blocks every connection.
- Screens in English and Bulgarian. The files are always in English.
- Opens files you already have, checks them, and updates them without touching text outside the profile part.

- 17 general types of work (`src/starters.js`) fill in most answers and bring five prompts each. The search knows about 230 job names, 63 of them with answers of their own; any other job goes in with the closest type.
- A before and after example (`src/example.js`), put together from prewritten pieces. No AI is asked.

- Up to five add-ons that fit the person's AI, tools and work (`src/addons.js`). Only add-ons on the AI makers' own pages, no paid placements. Check the list about once a month and change `CHECKED`.

## Build and test

    node build.mjs                      # writes dist/index.html, one self-contained page
    node --test tests/engine.test.cjs   # rules
    node tests/browser.test.cjs         # screens at 1366 and 390, both languages (needs Playwright)
    node tests/webdriver.test.cjs       # the main steps in Firefox and WebKit (see the top of the file)

Upload `dist/index.html` as `tools/clear-profile/index.html`. `dist/preview.html` is only for private previews.

## Where the limits come from (checked 21/12/2026)

- CLAUDE.md: under 200 lines, from the Claude Code documentation.
- AGENTS.md: Codex reads 32 KiB by default, from the Codex documentation. The 200-line advice is ours.
- ChatGPT custom instructions: 1,500 characters on Free and Go, 5,000 on paid plans, from OpenAI's help centre.
- GEMINI.md and Claude's instructions: no published limit found. The 200 lines and 3,000 characters are our advice.

## Licence

MIT, see `LICENSE`. The fonts in `fonts/` (IBM Plex, Bricolage Grotesque) are under the SIL Open Font License.
