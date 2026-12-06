# Changes from the Round 1 plan

The plan promised a Next.js application with a hosted model and a 40 request golden set. What shipped is different in five places, and each change is deliberate.

## 1. Next.js to React and Vite

**Planned:** Next.js 15, App Router, TypeScript, Tailwind, shadcn/ui.

**Built:** React 18 with React Router and Vite, one hand written stylesheet, no UI kit. The engine stays a plain module that the browser and the server share.

**Why:** React gives the project a real page structure, which the product needs: a home page, a workbench, a method page, the packs, the team, and two legal pages. Vite builds in four seconds and produces a static bundle that any host can serve. Next.js would have added a server runtime and a build target we do not need, because the engine has no server side requirement.

## 2. A hosted language model to a deterministic engine

**Planned:** one hosted model with JSON schema output and temperature 0.

**Built:** a rules engine with per field support checks, a second pass verifier, and an explicit rejection log.

**Why:** two reasons. First, reliability: a judge opens the link on a bad connection and the product still works. Second, honesty: the plan's central claim was that a confirmed line must be traceable. That claim is easier to defend, and easier to demonstrate, when the proposer is auditable line by line. The interface between proposer and verifier is unchanged, so a model can be added behind the same gate later. That is the first Round 3 improvement.

## 3. The golden set is real and runs in the product

**Planned:** a 40 request golden set in a test harness.

**Built:** 49 fixtures in `public/js/tests.js`, runnable from the interface with a button, and from CI with `npm test`. Metrics are computed at run time, never hard coded: field accuracy, quote validity, false confirmed count, vague recall, cases passing.

**Why:** a claim about reliability that a judge cannot trigger is a claim about nothing. Now the judge presses the button.

## 4. Exposure moved from a side panel to the headline number

**Planned:** impact scoring as a field level attribute.

**Built:** one rupee range at the top of the page, computed from the open fields, the cheapest and the most expensive reading, and the user's own hourly rate.

**Why:** the first question a freelancer asks is not "how many fields are open", it is "what could this cost me". The number answers that before anything else on the page.

## 5. Accounts and a store, which the plan ruled out

**Planned:** "Data. No database, no accounts, no integrations", and in the privacy section, "No account, no retention by default; pasted text is processed and returned".

**Built:** optional accounts, scrypt password hashes, server side sessions, and one JSON store on disk that holds a saved brief's full request text.

**Why:** the second user in the plan is the small studio, where the person who took the call is not the person who delivers. That user needs the brief a week later, and a tab cannot hold it. The compromise is that nothing is written unless the user presses save: the review itself still runs in the browser and never touches the server. The privacy page and the terms now describe the store plainly, and the history page can delete any brief.

**What this costs.** The plan's "no retention" claim no longer holds once a user saves. It is a deliberate trade, it is disclosed on the page, and the static build switches the account features off entirely.

The anonymise toggle promised in the plan's privacy section is not built. Without a model there is nothing to send out, so the toggle would have had no effect; it belongs with the model work in Round 3.

## What the plan measured, and what this build measures

The plan set five numbers against a 40 request golden set. The suite that ships reports four of them, at run time, in the browser and in CI:

| Plan | Shipped |
| --- | --- |
| Status accuracy 85%+ | field accuracy, computed per run |
| Vague term recall 90%+ | vague recall, computed per run |
| False confirmed 0 | false confirmed count, computed per run |
| Over flagging 10% or less | not measured |
| Question usefulness 4.0 of 5 | not measured, needs users |
| Time to brief under 8 seconds | not measured |

The suite holds 49 cases: 12 realistic first contact messages, 20 written edge cases, 12 pack cases, and 5 money regressions added after a review found that `1.5 lakh` was read as `5 lakh` and `5k followers` as a budget. They are written by the team, not collected from real clients, and the plan's "twelve real anonymised requests" is not what this is. The metrics are honest about the fixtures they run on and nothing more.

## What did not change

- The three status columns, the quoted evidence, the editable brief, the checklist and the ranked questions all match the plan.
- The three named improvements are still the three named improvements, and all three are delivered. See `docs/ROUND3-IMPROVEMENTS.md`.
