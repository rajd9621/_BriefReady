# Fixes after the Round 2 review

A review of the v6 zip against the Round 1 plan found eighteen faults. This is what changed, in the order they were found. Every fix was verified in a browser, not only in the unit suite.

## The three that broke the demo

1. **Copy was gated behind a clarity of 80.** On the product's own example (clarity 52) the brief, the message and the checklist could not be copied, which made the core workflow a dead end: you cannot get the answers that raise the score without sending the questions you cannot copy. `copy()` in `src/pages/Review.jsx` no longer checks the score. Printing still waits for 80, and the interface says so in one line. Verified: at clarity 52 the clipboard now holds the message.

2. **Budget values were wrong.** `budget 1.5 lakh` was confirmed as `5 lakh`, `80k` as `80`, `2 cr` as `2`, and `5k followers` as a budget of `5`, which is the exact case `docs/ARCHITECTURE.md` claimed was rejected. The four packs now share one `BUDGET_PATS` and `BUDGET_SUPPORT` in `public/js/engine.js`: decimals survive, units are kept, and a number followed by a count noun (followers, users, pages, words) is not money. Five regression cases, T45 to T49, run with value assertions.

3. **The share link was dead.** `shareLink()` wrote `/review#b=...` and nothing read the hash, so the link opened an empty page. `src/pages/Review.jsx` now decodes the hash on mount and rebuilds the text, pack, rate and edits. Verified: a link restores the request and renders the board.

## Claims that did not hold

4. **Privacy page.** It said the tool writes nothing to local storage; the theme is stored. The sentence now names the theme and says no request text is kept there.
5. **Accounts were an undisclosed deviation.** The plan rules out accounts and a database. `docs/CHANGES-FROM-PLAN.md` now has a fifth section covering accounts, the JSON store, what it costs the "no retention" claim, and the anonymise toggle that was not built.
6. **Static deploy.** `netlify.toml` serves no API, so saving failed with a JSON parse error. `AuthContext` now detects a non JSON answer and exposes `apiOk`; the header hides sign in, the review hides save, the history page and the login page explain why. Verified on a static server: no console errors, the review works in full.
7. **Ctrl+Enter** did nothing. The textarea now runs the review on Ctrl or Cmd plus Enter. Verified.
8. **No 404.** The catch-all rendered the home page. `src/pages/NotFound.jsx` is routed instead.
9. **Sitemap and robots** used relative locations and pointed at `/privacy.html` and `/terms.html`. Both are now absolute and list the real routes. Replace `example.com` with the deployed host.
10. **Golden set wording.** The suite says 49 cases, and `docs/CHANGES-FROM-PLAN.md` says plainly which plan metrics are measured (three), which are not (over flagging, question usefulness, time to brief), and that the cases are written by the team rather than collected from clients.

## Housekeeping

11. Saving after loading a brief overwrote the old one: `run()` and `handleFile()` now clear `savedId`.
12. The browser scripts hard coded one machine's puppeteer and Chromium paths. `scripts/lib/browser.cjs` resolves both, `CHROME_PATH` and `PUPPETEER_PATH` override, `puppeteer-core` is a dev dependency, and `npm run e2e` and `npm run api` are wired up.
13. `docs/ARCHITECTURE.md` no longer claims "no database", "no build step" or "static by default" while shipping a Vite build and a JSON store. It also records that `/api/review` exists for other clients and is not called by the browser.
14. Values are cleaned before display: no trailing comma (`40,000` not `40,000,`), and a count above one is pluralised (`5 pages`, `30 seconds`).
15. The login card was invisible for 2.05 seconds but still focusable. It now arrives at 1.2 seconds with the lamp. Verified: opacity 1 and focusable at 1.7 seconds.
16. Engine version is 2.0.0, matching `package.json`.
17. `docs/FEATURES.md` says twelve fields on the web pack, four message tones, a 49 case suite, a real 404 and a share link that restores.
18. README deployment section now says which features need the Node host.

## How this was checked

```bash
npm ci
npm run check     # house rules, 50 files
npm test          # 49 cases, 159 assertions, false confirmed 0
npm run build
npm run e2e       # save, history and reopen in a real browser
```

Browser runs also confirmed: copy at clarity 52, Ctrl+Enter, a share link round trip, the 404 page, and the static host with accounts switched off and no console errors.
