# BriefReady, changes from the 5 Dec 2026 audit (v5 fixed build)

Tested before this build: the site scored 6.5/10 as a user, in dark and light
mode, as a signed-in user and as an admin seeker. Every item below was fixed
in this build and re-tested. Nothing that worked was removed.

## How to run
```sh
npm ci
npm test          # 67-case suite, must be 67/67
npm run build     # Vite production build
npm start         # Node server on http://localhost:8080 (accounts + history)
```
For development: `npm run dev` (Vite on :5173, /api proxied to :8080).
Static hosting (Netlify) still works for the review page; accounts, history
and the admin overview need `npm start`.

## Fixes (audit list, in order)
1. **Deliverables checkbox**, clicking the box or the text toggles it now,
   with a done count ("2 of 4 done") in the card header. Ticks reset when a
   new result is produced.
2. **Q2 placeholder leak**, "Which of these must work on day one: that?"
   is gone. With no features listed the question is now "What features must
   work on day one, for example a contact form, payments, or booking?"
   (Hindi: "पहले दिन से कौन सी चीज़ें चलनी चाहिए?"). The same "that"
   fallback is fixed for the visual-direction question too.
3. **"thoda" mis-tagged**, "thoda" no longer counts as visual direction.
   "thoda jaldi" now reads only as speed (delivery date, via "jaldi"), and
   the draft brief no longer repeats "thoda" as a style word.
4. **v2 loses manual edits**, edits marked "EDITED BY YOU" are merged into
   the new version when they still apply, and dropped only when the reply
   settled that field with a different value. Editing the brief also updates
   the Deliverables list (it uses the edited value).
5. **Counts / exposure unstable**, the engine now recomputes the ledger
   from the final fields, so "phrases quoted" is exactly the number of
   quoted phrases the Original Request pane draws, and "verified" is the
   confirmed count. The exposure numbers are shown exactly as computed:
   the count-up animation that made the same input read 280 h, then 246 h,
   then 228 h while animating is removed from the risk strip. The engine
   itself was verified deterministic (two runs, identical output).
6. **Print**, fixed again in the visual fix round: the clarity 80 gate
   is removed. Clicking Print always opens the browser print dialog
   (Save as PDF is one of its destinations). The print call is deferred
   60 ms so React settles before the native dialog opens. The print
   stylesheet hides the header, wizard, buttons, export bar and other
   chrome, and forces dark text on white, so the brief prints cleanly
   in both themes.
7. **Attach a file**, the button is now a real `<label>` for the file
   input (a `display:none` input did not reliably open the picker). PDF,
   DOCX, TXT and photos are ingested as before; a failure shows an error
   message, never silence. The input also resets after each file so the
   same file can be picked twice.
8. **Card click**, clicking a Confirmed/Unclear/Missing card now scrolls
   to its phrase in the Original Request and flashes it (stronger highlight
   + outline), and flashes the card itself. Clicking a highlighted phrase
   now scrolls to its board card too (both directions work).
9. **Pack change**, changing the pack re-runs the analysis automatically
   on the same text. Changing the hourly rate re-runs too (debounced), so
   the exposure money never shows the old rate.
10. **Homepage example counts**, recomputed from the engine: the example
    sentence gives 1 confirmed, 3 unclear, 8 missing, 8 questions. The
    homepage now says exactly that.
11. **Team page**, About is now linked in the header nav and the footer,
    and lists all four with roles: Raj Dubey (Team leader, Research and
    documentation), Srujan Devadiga (Backend and AI pipeline), Shlok
    Dobarkar (Frontend and interface), Bhavya Trivedi (QA, design and
    testing).
12. **Admin**, new read-only demo overview at `/admin` (linked in the
    footer): total accounts, total saved briefs, and the 10 most recent
    briefs (title, pack, counts, date). Aggregate counts only, no names,
    emails or request text. Served by `GET /api/admin/overview` from the
    existing store. No admin login was invented.
13. **Update saved brief**, saving now shows a persistent note next to the
    button ("Saved to your history · 6:12 pm as ...") as well as the toast,
    so the confirmation cannot be missed.
14. **Test suite**, 18 new cases (6 Design, 6 Content, 6 Video), so the
    suite is 67 cases: Web 43, Design 8, Content 8, Video 8. The
    user-facing case list no longer shows the internal file path
    `public/js/tests.js`, and the suite now shows its per-pack coverage.
15. **Dark-mode primary buttons**, the bug was `button.primary` using
    `var(--ink)` as its background: in dark mode `--ink` is near-white, so
    white text sat on a white button. Primary buttons now use dedicated
    variables (light: ink button + white text, as before; dark: blue
    #1f4ed8 button + white text). "Review the request", "Sign in",
    "Create account" and "Copy brief" are readable in both modes.
16. **Layout voids**, the review board is now a masonry flow (no empty
    column under the single Confirmed card), the outputs are balanced
    (brief + checklist in the left column, questions in the right), and the
    Packs page is centred with a "Try this pack" link per pack.
17. **Highlights + grey text**, highlight marks are stronger in both modes
    (deeper blue, bolder text, underline), small grey labels are darker in
    light mode and lighter in dark mode, footer/body grey contrast is raised
    in dark mode.
18. **Message preview**, the preview is now a contained box (max height,
    scrollable, bordered, panel background) instead of overflowing text.
19. **Look polish**, light touch only, same navy + blue theme, no red +
    black, no purple-blue gradients: card shadows, pack tiles are now real
    links to `/review?pack=…`, consistent buttons, stronger focus states.
    No new pages or sections were added beyond About links and /admin.

## Two engine bugs found while fixing (not in the audit list)
- **Budget misread**: "customers. 60" was read as money "rs. 60" because the
  currency pattern matched "rs" inside "customers". The pattern now
  requires a word boundary (`\brs`, `\binr`); real money ("₹50,000",
  "Rs 120000", "1.5 lakh") still matches. Regression case T65 covers it.
- **Content-owner gaps**: "We will send the product photos" and "We have
  the photos" were missed in the design/content packs. The patterns now
  allow filler words before the noun and recognise "we have …" in those
  packs.

## Starting loader
The loader from `briefready-loading-animation__1.html` plays first on every
site load (about 2.6 s, with a Skip button), then slides away. It was
re-themed to the site's own palette (warm paper / dark navy, blue accent),
uses the Option 1 logo, system fonts only (no Google Fonts / CDN), and lives
in `public/loader.css` + `public/loader.js` so the server's CSP is kept.
Reduced-motion users get a 350 ms version.

## Sign-up page = lamp page
`src/pages/Login.jsx` is now the lamp page
(`Lamp_v3_Creature_Lean_on_Card.html`) in full: creature, lamp, pull
interaction, lean-on-card animation, exactly as in that file. Only the
branding changed to BriefReady (name, Option 1 logo, card wording "Sign in
to BriefReady" / "Join BriefReady"). The old login design is deleted
(`HamsterScene.jsx` and its CSS are gone). The form still calls the real
server auth (`/api/auth/login`, `/api/auth/signup`, password minimum 8);
on success it opens `/history`. The lamp's Three.js is bundled as
`public/js/three-r149.js` and its behaviour as `public/js/lamp-login.js`,
so the page works fully offline. A "Continue without an account" link is
included (the "Skip the lamp" button was removed in Round 2, see below).

## Logo
Option 1, the B + document check mark, is the logo:
`public/assets/logo.png` (and `logo.webp`), used in the header, the loader
and the lamp sign-up page top bar.

## Found while testing the fixed build (all fixed, re-tested)
- **Background canvas crash**: `BackgroundMotion` could call
  `ctx.arc` with a negative radius when a frame delta went slightly
  negative (visible as a console `IndexSizeError` on Review). The frame
  delta is now clamped to 0 and the ring radius is guarded with
  `Math.max(0, r)`.
- **Checklist grammar**: an edited deliverable starting with "a" produced
  "Deliver the a 5-page modern business website". The checklist now drops
  the extra article when the text already starts with a/an/the.
- **Suite reachability**: the 67-case suite only rendered after a review
  had run, so a fresh Review page had no way to run it. It now renders on
  the Review page regardless of whether an analysis has run.

---

# Round 2 UI/UX fixes (2026-12-06)

Found by watching the 1-minute walkthrough video frame by frame, plus a
full audit of every page (Home, Review, How it works, Packs, About,
Login/lamp, History, Admin, Privacy, Terms, 404) in dark + light mode at
1280px and 390px. All 19 Round 1 fixes still work; `npm test` still
67/67, `npm run build` still passes.

## The 10 video items

1. **Loader peek (Home text showing under the loader).** The loader is a
   full opaque `#0B0B0C` overlay until it slides away; the slide itself is
   unchanged. The Skip button is now a small pill at the bottom right
   (it was accidentally stretching full-width because the generic
   `.loader > *:not(.bg-canvas)` rule outranked it).
2. **Dark-mode Review clipping + empty left column.** Two real causes
   found: (a) the results section had no `id="results"`, so the
   `scroll-margin-top` rule never applied and the sticky 62px header
   covered the top of the summary after `scrollIntoView`, the section
   now has the id and the summary lands 78px below the header. (b) The
   results were two stacked grids, which left a ~1,275px empty void
   under the short source pane. The results are now one two-column grid
   (left: source pane + draft brief + questions; right: board + checklist
   + client reply loop + action buttons), the columns end within 86px
   of each other. The source pane still sticks under the header on
   desktop.
3. **"To be confirmed." repeated 11 times.** Unclear rows now read
   `The request says "…".` and missing rows read `Not stated.`, same
   information, scannable at a glance. The draft-brief header now says
   "N to confirm · click any line to edit it".
4. **Lamp-off page empty.** The stage is scaled up 1.15x on desktop, the
   card is wider (440px) with larger type, and a hint line now shows
   while the lamp is off: "Pull the cord to turn the light on, or click
   the lamp." The creature is visible once the light comes on (it leans
   on the card), as in the approved design.
5. **Lamp-on "Continue without an account" invisible.** It is now a
   solid blue pill (`#1f4ed8`, white bold text) instead of faint grey
   text, visible in both lamp-off and lamp-on states.
6. **Packs top clipped + gap above footer.** Footer margin and the
   prose/legal bottom padding were oversized; both tightened, and the
   final Packs link is now a primary button.
7. **Home hero right half empty.** The hero is now a two-column grid
   with a worked-example card on the right (1 confirmed, 3 unclear,
   8 missing, 8 questions, linking to /review). No new sections added.
8. **Light mode cream + noisy dots.** Light theme is now clean white
   (`--paper:#ffffff`, panels `#f5f5f3`/`#ebebe8`); the background dot
   alpha dropped from 0.13 to 0.06 (light) and 0.17 to 0.10 (dark).
9. **Review textarea huge + "Use an example" faint.** Textarea
   min-height 232px → 200px with a richer placeholder that shows an
   example sentence; "Use an example" is now a real button instead of a
   faint ghost link; placeholder colour darkened.
10. **Long questions list + cut-off preview.** The questions list shows
    the top 5 with a "Show all N questions / Show fewer" toggle (the
    message preview always contains all questions); the preview is
    340px tall and fully contained in its card; list item padding
    increased.

## Lamp follow-ups (added during Round 2)

- **Bigger / fuller sign-up page:** stage scaled 1.15x, card 380px →
  440px, larger heading/inputs/button, bigger top-bar logo, wider scene
  gap. On mobile the stage scales 0.72x and the top-bar subtitle hides.
- **"Continue without an account" colour:** solid blue pill, white bold
  text (see item 5).
- **"Skip the lamp" removed:** the top-right pill button is gone
  completely, nothing replaced it. Pulling the cord / clicking the lamp
  still turns the light on. (The unused `window.__lampSkip` function
  remains in `public/js/lamp-login.js`; it has no caller.)
- **Mobile lamp overflow:** the Three.js canvas and the lamp glow/cone
  used to push the page to 463px wide on a 390px phone. The canvas now
  sizes to its stage (`width/height: 100% !important`, needed because
  Three.js `setSize()` writes inline 470px dimensions on the canvas,
  which beat plain CSS) and the stage clips overflow on small screens -
  mobile lamp page is exactly 390px, no sideways scroll, and the
  creature is fully visible instead of being cut off at the right edge.
  The top-bar subtitle also hides below 900px.

## Loader restored exactly to the given file (correction)

The Round 1 loader had been simplified to a static background. The
loader is now restored verbatim from `briefready-loading-animation__1.html`:
the full neuron field, pointer firing/swelling/red glow, pulses along
synapses, chain firing, cursor tendrils, faint trail, wordmark/tag/progress
parallax, with its `pointermove`/`pointerdown`/`pointerleave` handlers,
4200ms duration and slide-away. Verified in the browser: moving the mouse
changes the canvas frame and moves the wordmark (parallax). Only the
BriefReady name/logo branding stays, plus a Skip button and an 8s safety
net so the loader can never trap the page.

**Theme note, read this:** the given loader file is black + red by
design (`--black:#0B0B0C`, `--red:#E10600`, red wordmark/fill/neurons).
The site itself stays navy + blue, no red + black theme, no purple-blue
gradients, the black/red look is confined to the loader only, because
the instruction was to restore that file exactly, full same.

Two things that had to change so the restored loader works as given:
- The server CSP (`server/index.js` and `netlify.toml`) blocked the
  loader's Google Fonts (Archivo + IBM Plex Mono). Both now allow
  `fonts.googleapis.com` (styles) and `fonts.gstatic.com` (fonts); the
  loader falls back to system fonts when offline.
- `Privacy.jsx` used to claim the page loads no external fonts, that
  became false with the restored loader, so the "Third parties"
  paragraph now discloses the Google Fonts load (no request text is
  sent to Google).

## Extras found in the audit (all fixed)

- **Mobile header overflow:** "How it works" now hides below 520px, so
  the 390px header shows only Review + Sign in and never scrolls
  sideways.
- **Dark-mode flash:** `.item:active` used a hard-coded light colour
  (`#fbfaf6`), it now uses `var(--panel)`, so tapping a question in
  dark mode no longer flashes light.
- **Card heads wrapping:** `.card-head` now wraps instead of letting a
  long title push its badge off the card.
- **Risk strip overflow:** `.risk` children can shrink (`min-width: 0`)
  and the big exposure figure wraps anywhere, so the summary never
  clips on narrow screens.
- **Brief rows on mobile:** `.briefrow` stacks to one column below
  620px; the example-strip arrow hides on mobile.
- **No horizontal overflow anywhere:** every page measured
  `scrollWidth == innerWidth` at 1280px and 390px, dark and light,
  after the fixes (0 overflow reports in the screenshot audit).

## Verification (Round 2)

- `npm test`: 67/67 cases, 246/246 assertions, 100% field accuracy /
  quote validity, 0 false confirmed.
- `npm run build`: passes (Vite, ~6s).
- Headless Chromium screenshots: all 11 pages × dark/light × 1280/390
  (52 shots), plus loader mouse-interactivity check (canvas frames differ
  after mouse moves; wordmark parallax confirmed), lamp off/on via real
  SPA navigation, Review column balance measured in the browser
  (gap 1,275px → 86px), mobile lamp/header measured at exactly 390px.
- Not verified: the native print dialog on Bhavya's own machine (code
  path verified with a stub in Round 1; the real OS dialog is still
  untested), and the loader's Google Fonts on an offline machine (falls
  back to system fonts by design).

## Round 3 fixes (2026-12-06)

1. **Light mode background:** light mode is no longer plain white. The
   same interactive neuron field as dark mode now runs behind it, drawn
   in deeper blue on white so it stays visible without hurting contrast.
2. **Interactive background, both themes:** the neuron field reacts to
   the mouse in dark and light mode (nodes swell and glow near the
   cursor, synapse pulses fire along lines, short tendrils follow the
   cursor, taps leave a ring). Touch works the same way. Verified in the
   browser: canvas frames differ after mouse moves in both themes.
3. **About page, "The team" removed:** the team section is gone
   entirely (no names, no roles). The rest of the About page is
   untouched.
4. **Loader:** duration 4.2s to 6.2s (a little slower), the "Skip ->"
   button is removed from the page, the script and the stylesheet, and
   the safety net moved to 11s. The loader's own interactive neuron
   background is the original file's code and is kept intact; the site
   now has the same interactive background everywhere else too, so the
   loader no longer feels like the only living part of the site.
   Otherwise the loader is full-same as the file supplied (black + red
   by design, the one exception to the navy + blue site theme).
5. **How it works, Option 1:** the eight stages are now connected
   glowing cards in a two-column pipeline (number badge, glow dot,
   connector arrow, hover lift) over the neuron background. Same eight
   stages, same words.
6. **Packs, Option 3:** tabbed interface, one pack at a time. Four tab
   buttons with field counts, one panel per pack with its fields as
   chips and a "Try this pack" button that opens the review page on
   that pack.
7. **Review, Option 4:** step wizard, Paste -> Review -> Send, with a
   progress bar. The step is derived from the result and the sent
   state; steps are clickable and scroll to the paste box, the results
   or the reply loop. Layout only: the engine, v1/v2, questions,
   checklist and copy/export are unchanged. A live example also runs
   from `/review?example=web`.
8. **About last section:** NOT changed. Per Bhavya's correction, the
   "What changed after Round 1" / "The three improvements for Round 3"
   / "How to check our claims" wording and layout were left exactly as
   they were in Round 2. (The earlier plan to redesign this section was
   cancelled.)
9. **Sign out:** removed from the "Your briefs" page body; it now lives
   in the header (top right) whenever you are signed in, and returns to
   the home page.
10. **Print / Export prominent:** a bordered "Export & send" bar sits
    right under the result summary with Print or save as PDF (primary),
    Copy brief, Copy message and Save to history. The same handlers
    drive the existing actions row, so nothing is duplicated.
11. **Footer richer:** three columns (brand + tagline + proof line;
    Product links; About links) plus a bottom row with the version.
12. **Review results enhanced:** a stats strip under the summary
    (confirmed / unclear / missing / questions counts) beside the
    clarity score and guess-exposure panels.
13. **Reply diff enhanced:** a progress bar (confirmed/total percent)
    and two panels, "Now confirmed" and "Still open", listing what the
    reply settled and what is still missing.
14. **Mobile:** proper mobile layout, not shrunk desktop. Wizard steps
    and pack tabs scroll horizontally, the pipeline and history cards go
    one column, the export bar stacks to full-width buttons, the footer
    goes one column, controls stack, and a sticky bottom action bar
    (Review again / Copy brief / Print-PDF) appears only at 700px and
    below. No horizontal overflow at 390px on any page; the lamp page
    is fully visible at 390px.
15. **Home, same OP treatment:** hero rail carries a "LIVE" badge and a
    "Run this live example ->" button that runs the example review, plus
    a "Try it on your own request" link.
16. **History enhanced:** saved briefs are cards (pack chip, date,
    title, word count, confirmed/open counts, Open/Delete) in a grid,
    with a richer empty state ("0 saved", "Review your first request"
    button).
17. **Rounds 1 and 2 kept working:** all 19 audit fixes, the loader,
    the lamp sign-up page ("Skip the lamp" removed, "Continue without
    an account" as a visible blue pill, page scaled up), the Option 1
    logo, /admin, and dark-mode button readability are all unchanged
    and re-verified.

## Verification (Round 3)

- `npm test`: 67/67 cases, 246/246 assertions, 100% field accuracy /
  quote validity, 0 false confirmed.
- `npm run build`: passes (Vite, ~6s).
- Headless Chromium checks: loader visible with no Skip button and an
  interactive canvas; site background canvas frames differ after mouse
  moves in light and dark mode; wizard shows steps 1 and 2 on with a
  58% bar after the example run; export bar present; result stats read
  "4 confirmed, 2 unclear, 6 missing, 8 questions to send"; 8 stage
  cards on How it works; pack tabs switch panels; About has no team
  section and the last section is word-for-word the Round 2 text;
  reply loop verified by real typing (version 2 of 2, 3 new confirmed,
  7 of 12, diff bar 58%); lamp page has no "Skip the lamp", the guest
  pill is blue with white text, the light turns on by itself at about
  9s and by pulling the cord; History has no Sign out button in its
  body; Admin renders; mobile 390px Review shows the wizard and the
  sticky action bar with 0 overflow; overflow-x is 0 on every page
  measured, dark and light, desktop and mobile. Screenshots inspected
  by eye: Home light/dark, Review wizard and results, How it works,
  Packs, About, lamp light-on, mobile Review.
- Not verified: the native print dialog on Bhavya's own machine (code
  path verified with a stub in Round 1; the real OS dialog is still
  untested), and the loader's Google Fonts on an offline machine (falls
  back to system fonts by design).

## Round 3 visual fix (same ZIP name, v3 rebuilt)

The first v3 build had the right structures (pipeline, tabs, wizard) but
the pages did not look like the option images the user picked. This
rebuild matches the images: icons, glow, layout, spacing.

- **How it works, Option 1:** two columns of glowing navy cards, big
  blue number above a line icon on the left, title and text on the
  right, connector stubs with a glowing dot at each card edge and a
  chevron in the centre gap. Same 8 stages, same words.
- **Packs, Option 3:** one big glowing panel, icon tabs centred on top
  (globe, pen, document, video), the active tab a solid blue pill, the
  pack's real fields as glowing icon cards (one icon per field), one
  big blue "Try this pack" button. Same 4 packs, same fields.
- **Review, Option 4:** one big panel with a "Step-by-step wizard"
  label, numbered circles sitting on a progress line, step name and
  sublabel under each circle; the paste card has a "Step 1, Paste"
  header with an Active pill, a glowing textarea with a character
  count, and a bottom row with the hint on the left and Clear plus a
  big blue Review button on the right. Same flow, same text, same
  engine.
- **Loader logo:** the red "B" box above the wordmark is replaced by
  the site's blue Option 1 logo (public/assets/logo.png). The rest of
  the loader is unchanged.
- **Result page overlap:** the sticky first card of each result column
  is removed. A stuck source pane and board used to sit on top of the
  content scrolling underneath them, so the questions, the reply
  button and the action buttons overlapped the cards above them.
  Every card keeps its own space now.
- **Print:** the clarity gate is gone, Print always opens the dialog,
  and the print stylesheet now also hides the wizard, export bar and
  reply controls and forces dark text on white.
- **Em dashes:** none remain anywhere in the project (website, print
  output, engine strings, lamp login, loader, docs). Verified by
  grep.

## Verification (Round 3 visual fix)

- `npm test`: 67/67 cases, 246/246 assertions (re-run after the fix).
- `npm run build`: passes.
- Headless Chromium screenshots at 1280px dark mode compared
  side by side with the three option images: How it works, Packs,
  Review (before and after a run). Loader screenshot shows the blue
  logo. Result page screenshot after a full example run, scrolled to
  the questions and to the reply loop, shows no overlapping text or
  buttons (checked by eye and by a bounding-box overlap scan, which
  returned zero overlaps). Mobile 390px and light mode re-checked,
  no overflow (scrollWidth 390 on all three mobile pages, 1280 on
  desktop).
- The pipeline reads down each column, 01 to 04 on the left and 05
  to 08 on the right, exactly like the Option 1 image.
- Print verified in headless Chromium: clicking Print calls
  window.print (stubbed and counted, 1 call), and the print-media
  render hides the header, wizard, buttons, export bar, reply
  controls and neuron canvases. The first print check showed dark
  cards with dark text, so the print stylesheet was changed to a
  full reset (all backgrounds transparent, all text #111 on white)
  and re-checked: the printed brief is fully readable, with the
  quoted phrases still highlighted.

## Round 4: voice typing, login-only features, free note, header, new tools

- **Voice typing (Review, Step 1 Paste):** a mic button sits inside the paste box. It uses the browser Web Speech API, no server and no new dependency. Words still being recognised show live after the text; final words are appended. The button turns red and pulses while listening, with a "Listening" line under the box. Tap again to stop. If the browser has no speech recognition, the button shows "Voice typing is not supported in this browser. Please paste or type instead." If the microphone is blocked, it says so and how to allow it. Voice-typed text reviews exactly like pasted text.
- **Voice brief:** a labelled "Voice brief" button beside "Attach a file" starts the same recognition for speaking the whole client message. It shares the listening state with the mic button.
- **Photo to brief:** a labelled "Photo to brief" button opens the file picker for images only. The photo is read in the browser with the offline Tesseract OCR already in the project (worker and English data ship in public/), and the read text is put into the paste box. The file chip shows the real OCR confidence. If no text can be read, the message says so plainly.
- **Risk meter:** after a review runs, a meter shows Low, Medium or High risk. Its position is 100 minus the clarity score, and the drivers are shown beside it: missing count, unclear count, and exposure hours if every open decision is guessed. No invented scores.
- **Login-only features (visible only after sign-in, never to guests):** a Dashboard at /dashboard with real stats from the user's saved briefs (total briefs, average clarity, how many reached v2, open decisions), Reminders (briefs with open decisions and no client reply yet, with a follow-up message built from the real brief and a Mark replied action), Drafts (unfinished requests saved from the Review page and continued later), a Client list (each client's briefs in one place, searchable by name, with an inline name field), My templates (saved pack, rate, tone and extra questions, applied to the Review page with one tap), Export all (all briefs together as a PDF through the print window, or as a ZIP with one file per brief, built with a dependency-free ZIP writer), and Profile and settings at /settings (account name and email shown, hourly rate and default message tone saved and used as the Review defaults). Saved briefs now also store their clarity score and version count, so the dashboard numbers are real. The header shows a Dashboard link only when signed in. Guests see a sign-in prompt on both pages, exactly like History.
- **"Admin demo" removed:** the footer link is deleted from the code. The /admin page still opens by URL, but no Admin demo link or pill shows anywhere in the UI.
- **Lamp sign-in placeholder:** the Email field now shows "bhavya@example.com" instead of "you@example.com". Placeholder only, no login logic changed.
- **Free forever:** the core review is free for everyone, no login and no limit. A "Free forever, no card needed" pill sits on the Home page, and the Review page says the same in words. No paywall and no limits were added. The guest flow is unchanged.
- **Header, Option 2:** the top bar is now a floating rounded bar: the same logo and tagline, centre nav links as pills, a bright blue Sign in button, and the round theme toggle. Signed-in users still get Dashboard, My briefs, their name and Sign out in the header. The user name hides on small screens so the bar never overflows at 390px.
- **How it works, lower sections:** "Why the confirmed column can be trusted", "What the numbers mean", "What it does not do" and the "Open the review page" button are now glowing cards with icons in the same Option 1 style as the pipeline. The words are exactly the same, only the visual design changed.
- **Light mode softened:** the white was too bright, so the paper is now a soft off-white, cards a touch off-white, panels a touch deeper. Text is unchanged and stays readable, and the interactive neuron background is still visible.
- **Em dashes:** none in any new text or code.

## Verification (Round 4)

- `npm test`: 67/67 cases, 246/246 assertions.
- `npm run build`: passes.
- Headless Chromium checks (see the verification script): voice mic present and visible, unsupported and blocked-mic paths show clear messages, a mocked recogniser proves interim words show live and final words append, typed text still reviews, the login placeholder reads "bhavya@example.com", guests are blocked from Dashboard and Settings while signed-in users see them, settings rate and tone apply on the Review page, drafts save and continue, a saved brief feeds real dashboard stats, reminders appear and clear, the client list renames and searches, templates apply their pack, rate, tone and extra questions, a reply creates v2 and the dashboard counts it, the ZIP download is a valid ZIP with one file per brief, the PDF export builds a print window with the briefs in it, "Try this pack" works for all four packs and applies each pack on the Review page, the risk meter position matches 100 minus the clarity score, the header matches Option 2 in dark and light with no overflow at 390px, and the How it works lower cards keep the exact words. Photo OCR was verified end to end with a rendered test image: the text was read and put into the paste box with its confidence shown.
- Not verified live: real speech recognition needs a real microphone on the user's machine, and OCR accuracy depends on the photo's sharpness on the user's machine.

## Round 4 (continued): About and Home visual enhancements

- **About page:** the sections are now glowing cards with icons in the same Option 1 navy and blue style as How it works: "What changed after Round 1" and "How to check our claims" are wide cards, "The three improvements for Round 3" are three numbered cards with icons, and "Open the review page" is a glowing button. The words are exactly the same, including the three Round 3 improvements, which stay as-is.
- **Home page, full page:** every section below the hero is enhanced in the same navy and blue style. "Why we built this" (01 The message, 02 The guess, 03 The bill) and "Three steps, no account" are now separate glowing cards with icons and an accent tag. "What happens to one sentence" is a glowing strip with a blue arrow. "Three things only this tool does", "Why you can trust the confirmed column" and "Four packs, one workflow" are glowing tiles with icons and a hover lift. Every section title has a blue accent bar, and the closing line under "Why we built this" is a glowing callout. The words are exactly the same everywhere, only the visual design changed, and the hero is untouched.
- **Verification:** headless Chromium full-page screenshots of Home (home-full.png) and About (about-full.png) show the enhanced sections, with all section titles, card counts (6 step cards, 10 tiles on Home; 5 cards on About) and icon counts checked, the exact words checked, and no horizontal overflow at 1280px or at 390px.
