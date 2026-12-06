# BriefReady

Turn a vague project request into a brief that separates what the client confirmed from what is unclear and what is missing, with their own words quoted beside every line.

Built for CodeCrafters India 2026, Round 2, by **The Hellfire Coders**.

---

## The idea

A freelancer gets "Build a modern website quickly" on WhatsApp and has to price it by guessing. BriefReady reads that message, keeps every confirmed fact attached to the exact phrase it came from, re-checks that phrase against the text before showing it, and lists the decisions nobody has made yet, ranked by what guessing wrong would cost. It never fills a gap. It asks a question instead.

## Stack

| Layer | Choice |
| --- | --- |
| Front end | React 18, React Router 6, Vite 5 |
| Styling | one hand written stylesheet, no UI kit |
| Engine | plain JavaScript module, shared by browser and server |
| Server | Node http, zero runtime dependencies |
| Accounts | scrypt password hashes, HttpOnly session cookie, fourteen day expiry |
| History | one JSON store on disk, atomic writes, no database to install |
| Documents | pdf.js, mammoth, tesseract.js, all code split and loaded on demand |
| Tests | 49 fixtures, plus API, browser, motion, theme and file ingestion tests |

The engine has no framework inside it, so the same code runs in a tab, in Node, and in the test suite.

## Run it

```bash
npm install
npm run dev        # http://localhost:5173
```

Production:

```bash
npm run build      # writes dist/
npm start          # serves dist/ and the API on http://localhost:8080
```

Checks:

```bash
npm test           # 67 case suite, exits non zero on a failure
npm run api        # signup, login, save, list, delete against a temp store
npm run e2e        # drives the real pages in a headless browser
npm run check      # house rules: no em dashes, no purple, no gradients, no pills, no emoji, no AI badge
npm run verify     # check, then test, then build
```

## Pages

| Route | What it is |
| --- | --- |
| `/` | What the product does, one worked example, the packs |
| `/review` | The workbench: paste, review, brief, checklist, questions, suite |
| `/how-it-works` | The eight stages and why the confirmed column can be trusted |
| `/packs` | The four domain packs and the fields each one checks |
| `/about` | The team, what changed after Round 1, the Round 3 plan |
| `/login` | Sign in or create an account, behind the lamp animation |
| `/history` | Your saved briefs, with open and delete |
| `/privacy` | Privacy policy |
| `/terms` | Terms of use |

## Layout

```
index.html            Vite entry, loads the engine then the app
public/
  js/engine.js        extractor, verifier, packs. Shared by browser and server
  js/tests.js         40 fixtures and the runner
  assets/favicon.svg
  robots.txt, sitemap.xml
src/
  main.jsx            router and mount
  App.jsx             routes
  styles.css          the whole design system
  components/         header, footer, board, editor, checklist, questions, suite
  pages/              the seven pages
  lib/                formatting and small helpers
server/index.js       static host with SPA fallback, auth, history and the review API
server/lib/store.js   the JSON store
server/lib/auth.js    password hashing, cookies, validation
server/lib/ratelimit.js  in memory counters
scripts/              test and house rule checks
docs/                 architecture, features, changes from the plan, Round 3 plan
```

## How the honesty works

1. Every field is a decision the brief needs, defined in a domain pack.
2. A pattern proposes a value and the exact phrase it came from.
3. A support check asks whether that phrase can carry that field. "5k followers" is not a budget, so it is rejected and logged.
4. The verifier re-finds the quote in the source before anything renders. If it is gone, the field drops to Missing.
5. The renderer has no other source of text, so an unsupported line has nowhere to hide.

## Deploy

**Static.** `npm run build`, then drag `dist/` onto Netlify Drop or Cloudflare Pages. Add a redirect so client side routes resolve to `index.html`. On a static host the review works in full and the account features switch themselves off: the interface checks for a JSON answer from `/api/auth/me` and hides sign in, save and history when the host serves `index.html` instead. Nothing fails silently.

**With the API.** Any Node 18 host: `npm run build && npm start`. Set `PORT` if the platform needs it. Point the domain at the host and add the CNAME. This is the only way to get accounts and saved briefs.

Replace `example.com` in `public/sitemap.xml` and `public/robots.txt` with the host you deploy to: sitemap locations have to be absolute.

## Team

| Member | Role |
| --- | --- |
| Raj Dubey | Team leader. Research, problem definition, architecture, field schema, documentation |
| Srujan Devadiga | Engine: extractor, verifier, decision model, packs, API |
| Shlok Dobarkar | Interface: workbench, review board, editor, question set, accessibility |
| Bhavya Trivedi | QA and design: fixtures, test reporting, user testing, demo script |

## Licence

MIT. See `LICENSE`.


## The three rules

| Rule | What it does |
| --- | --- |
| **Citation guard** | A Confirmed line must quote a phrase that really exists in the request. The quote and its offsets are stored together, then looked up again before the page renders. A line that cannot be found drops to Unclear or Missing, and the rejection is logged. |
| **Client reply loop** | Paste the client's answer back and each settled item moves up, quoting the reply. Every round is kept as a version, and you can switch between them. |
| **Clarity score** | 0 to 100, weighted by what each open decision costs to get wrong. Confirmed counts fully, unclear counts partly, missing counts nothing. Export unlocks at 80. |

## What you can paste

| Input | How it is read |
| --- | --- |
| Text | Typed or pasted, including forwarded WhatsApp messages |
| `.pdf` | Text layer extracted page by page with pdf.js, up to 30 pages |
| `.docx` | Extracted with mammoth |
| `.txt`, `.md`, `.csv` | Read directly |
| `.png`, `.jpg`, `.webp` | OCR with tesseract.js, running locally in a worker |

Everything runs in the browser. No file is uploaded, and no document ever leaves the tab. The PDF, Word and OCR engines load only when a file of that kind arrives, so the first page stays small.

Old `.doc` files cannot be read in the browser, and the app says so instead of failing silently.

## Languages

The engine reads requests written in English, Hindi (Devanagari) and Hinglish. It detects the script, quotes the phrase in the language it was written, and writes the questions back in the same language. The message composer also offers a Hindi tone.

Hindi coverage includes vague words (आधुनिक, जल्दी, थोड़ा, सिंपल, प्रीमियम), page counts, rupee amounts with lakh and crore, month names, revision counts, and ownership phrases such as "मैं तस्वीरें भेज दूंगा". Four of the forty four test cases are Hindi or Hinglish requests.

## Theme

Light and dark, with the switch in the header. The first visit follows the operating system, the choice is stored in `localStorage`, and a small script in `public/theme-init.js` sets the attribute before React mounts so there is no flash of the wrong colour.

## Motion

One canvas sits behind every page: a field of small marks, like a sheet of decisions. Most are filled. A few are hollow, and those pulse slowly, because they are the gaps the product exists to find. The field leans away from the pointer, drifts with the scroll, a tap sends a ring through it, and each route change gives a small burst. Colours are read from the active theme, so it inverts in dark mode.

Around it: a route bar across the top, a short page transition, sections that fade up once as they enter the viewport, a staggered hero, numbers that count up in the exposure strip, and quiet press states on buttons. Everything switches off under `prefers-reduced-motion`.

## Accounts and history

The tool works without an account. An account exists for one reason: so a brief can be reopened a week later, with the original request beside it. The Round 1 plan ruled accounts out ("no database, no accounts"); this build adds them, and `docs/CHANGES-FROM-PLAN.md` records why. Nothing is stored unless the user presses save.

- `POST /api/auth/signup`, `/login`, `/logout`, `GET /api/auth/me`
- `GET|POST /api/briefs`, `GET|DELETE /api/briefs/:id`
- Passwords are hashed with scrypt and a per user salt, never stored as text
- The session is a random token in an HttpOnly, SameSite=Lax cookie that expires after fourteen days
- Auth endpoints are rate limited, and every write checks the request origin
- The store is a single JSON file in `data/`, written through a temp file and a rename so a crash cannot leave it half written

To start clean, delete `data/db.json`. Nothing else depends on it.

## Fixed build, December 2026

See `CHANGES-FROM-AUDIT.md` for the full list of fixes from the 5 Dec audit
(19 items), the starting loader, the lamp sign-up page and the admin demo.
Run it with `npm ci && npm test && npm run build && npm start`.
