# Completed features

Everything below works in the deployed build.

## Core workflow

- [x] Paste a request and review it without an account
- [x] Original request kept beside the review, every extracted phrase highlighted in place
- [x] Three status columns: Confirmed, Unclear, Missing
- [x] Every confirmed line carries the client's own quote
- [x] Click a card to jump to its phrase in the original text
- [x] Editable brief, twelve fields on the web pack, edits marked as yours
- [x] Deliverables checklist built only from confirmed lines, each with its source
- [x] Questions ranked by exposure, with a reason under each
- [x] Copy brief, copy message, copy checklist, print or save as PDF
- [x] Share link that carries the whole state in the URL, and restores it on open

## Trust layer

- [x] Verification ledger: proposed, verified, rejected
- [x] Rejected phrases listed with the reason they failed
- [x] Support checks per field, so a number in the text is not mistaken for a budget
- [x] Second pass verifier before anything renders
- [x] 49 case suite that runs in the browser, with live metrics and value assertions on money
- [x] Static house rule check: no em dashes, no purple, no gradients, no pills, no emoji

## Decision layer

- [x] Guess exposure in hours and rupees, at the user's own rate
- [x] Two or three readings per vague term, each with an hour range
- [x] Ambiguous words resolved from their neighbours (timeline versus money)
- [x] Explicit not-decided signals ("no budget decided yet") become Unclear, not Missing

## Delivery layer

- [x] Four domain packs: web, design, content, video
- [x] Four message tones: formal, WhatsApp, Hinglish, Hindi
- [x] Print stylesheet for a clean PDF, unlocked at a clarity of 80
- [x] Keyboard: Ctrl and Enter to run, tab order, focus rings, Enter to commit an edit
- [x] Reduced motion respected
- [x] Privacy policy, terms, favicon, robots, sitemap, a real 404 page

## Server

- [x] Static host with correct types and cache headers
- [x] `POST /api/review` returning the same shape as the browser
- [x] `GET /api/health`
- [x] Rate limiting, body size cap, security headers
- [x] Request bodies never logged
