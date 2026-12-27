# The public website

- `src/` pages, text and movement (plain JavaScript), `site.css` the look.
- `node web/build.mjs <path to esbuild>` writes `public/s/site.js`, `public/s/site.css` and `src/generated/pages.json`. Run it after every change here, then commit the results.
- `src/app/(site)/[[...path]]/route.ts` serves the pages. The contact form, chat, visitor numbers and admin use the same `/api` as before.
- The website before December 2026: `src/app/_previous` and the git tag `before-redesign`.
