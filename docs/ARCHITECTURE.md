# Architecture

## Shape

```
browser
  React 18 + React Router (Vite build)
    pages/        seven routes
    components/   board, editor, checklist, questions, suite
    public/js/engine.js   extractor, verifier, packs   (shared)
    public/js/tests.js    40 fixtures and the runner
        |
        |  POST /api/review  (for other clients; the browser never calls it)
        v
server/index.js   Node http, no dependencies
  serves dist/ with an SPA fallback
  /api/health
  /api/review     same engine, same output shape
  /api/auth/*     signup, login, logout, me
  /api/briefs     the signed in user's history
  lib/store.js    one JSON file, atomic writes
  lib/auth.js     scrypt hashes, session cookies
  lib/ratelimit.js
```

The engine is a plain JavaScript module with no framework inside it. React only renders what the engine returns, so the same code runs in a tab, in Node, and in the test suite.

One engine file is used by both sides. The browser never depends on the server, so the product keeps working if the API is down, on a plane, or from a file on disk. The server exists for a public API surface, for hosting, and for a health check.

## The pipeline

1. **Normalise.** The text is kept exactly as pasted. Offsets are computed against the original, never against a cleaned copy.
2. **Propose.** Each field in the active pack runs its patterns. A proposal is a value plus the phrase it came from plus character offsets.
3. **Support check.** Each field declares what its evidence must look like. A budget quote must contain a currency word or a number on its own, so "5k followers" is rejected. A date quote must contain a month, a weekday or a digit, so "24/7 support" is rejected.
4. **Verify.** Every confirmed field is looked up again in the source text. If the phrase is no longer there, the field drops to Missing and the rejection is logged.
5. **Open signals.** Some requests say out loud that something is undecided ("no budget decided yet"). Those become Unclear with a quote, not Missing.
6. **Vague mapping.** Vague words carry the decision they block and two or three readings with an hour range. A short list of genuinely ambiguous words ("flexible") is re-read from the words beside them, so "timeline is flexible" lands on the date and "budget flexible" lands on the money.
7. **Exposure.** For every open field, the cheapest and the most expensive reading are summed. Hours times the user's own rate gives the rupee range. The rate is an input, not a constant, so the number is the user's, not ours.
8. **Render.** The interface reads only the field objects. It has no other text to display.

## Data model

```js
{
  id: "delivery_date",
  label: "Delivery date",
  status: "confirmed" | "unclear" | "missing",
  value: "20 January",
  quote: "Go live by 20 January",
  start: 148, end: 169,
  verified: true,
  blocks: "the schedule and the payment milestone",
  readings: [{ t: "days, with a rush premium", low: 35, high: 55 }],
  low: 0, high: 55
}
```

A field without a quote cannot be Confirmed. The renderer has nothing to draw for it.

## Domain packs

Four packs, one schema each: web or app, design or brand, content or SEO, video. A pack is a list of field specs, each with patterns, a support check, a question, and an hour range. Adding a fifth pack is one object in `engine.js`, no interface change.

## Decisions worth defending

| Decision | Why |
| --- | --- |
| No UI framework, one stylesheet | Nothing to install in the interface, nothing to break on a judge's laptop |
| Engine shared by browser and server | One implementation, one test suite, no drift |
| Rules first, no language model | A judge can open the link and it always works. The verifier is already the hard part; a model can sit behind it later |
| Hour ranges, not prices | A tool that quotes a price is guessing. A tool that shows a range is informing |
| One JSON file, no database server | Nothing to install, nothing to explain in a privacy policy, and a brief is only written when the user saves |
| Static by default | The core workflow never depends on a server being awake. Accounts are the one feature that needs the Node host, and the interface hides them when it cannot reach it |


## Accounts and history

The product works without an account, and the review itself never touches the server. An account exists only so a brief can be reopened later.

| Concern | Decision |
| --- | --- |
| Password | scrypt with a 16 byte salt per user, compared with a timing safe check |
| Session | 24 random bytes in an HttpOnly, SameSite=Lax cookie, fourteen day expiry, stored server side so logout is real |
| Authorisation | every brief read, write and delete is filtered by the session user id, so one account cannot read another's row |
| Write safety | the store writes to a temp file and renames it, so a crash cannot leave a half written file |
| Abuse | auth endpoints are rate limited per address, and every write checks the Origin header |
| Deletion | a brief delete removes the row; the account can be removed on request |

The engine still runs in the browser for the review itself. Saving is an explicit action, so a pasted client message is not stored unless the user presses save.
