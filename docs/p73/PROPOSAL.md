# P7.3: Creative Experience Transformation (Claude Code proposal)

The proposal starts from the combined P7.2 candidate `118b299`. Its branch is `claude/p7.3-creative-prototype`, and it changes nothing in the current journey.

**Try the prototype:** run `npm run dev` (or `npm run build && npx vite preview`), then open `#/p73`. Chapter 1 is at `#/p73/1`. Its last button hands your plan to the current Day 2, so the prototype and the existing journey join up.

---

## 1. Why P7.1 and P7.2 stalled at about 6.5/10

I walked the candidate as a first-time visitor at 1366×768 and at 375 px. The problem is the shape of the experience, not a single screen.

1. **Every day has the same form-and-sidebar layout.** Each day is a heading, an instruction, a budget block and a grid of toggle cards, with a small preview to the side. P7.1 and P7.2 improved the parts of that shape (labels, spacing, explanations) but never changed the shape itself. More text added to a configurator still leaves a configurator.
2. **The product is not the protagonist.** The thing the visitor is building sits in a sidebar they have to remember to look at. On a phone it is behind a sheet. Consequences happen out of sight, so they are not felt.
3. **Rules arrive before stakes.** The first screen of Day 1 is «Бюджет на неделю: 30 ч», «Сборка вручную 41,5 ч» and a МОДЕЛЬ badge. The visitor is asked to manage a budget before they care about what it buys.
4. **The visitor starts in a state they did not create.** All 12 features are preselected («Выбрано 6 из 6»), so Day 2 opens with «Сверх бюджета на 11,5 ч». The first feeling is being handed someone else's mess.
5. **The candidate is absent from the middle.** He appears on the intro and at the finale. In between, the visitor never hears why these choices matter for hiring him. The «why work with me» payoff is deferred to the very end, so Days 1–5 feel like an exercise.
6. **Explaining instead of demonstrating.** Each fix added a sentence. Nothing teaches a mechanic by letting the visitor do it once, safely, and see the result.
7. **Honesty labels without a story read as disclaimers.** РЕАЛЬНО and МОДЕЛЬ are correct and must stay, but scattered across forms they read like legal small print. Placed at a moment of reveal, they become the point.
8. **Success was measured by tests, not people.** Every gate measured DOM, contrast and CI. None measured whether a first-time person understood what to do within 20 seconds.

## 2. The whole visitor experience, reconsidered

The message to MOX is: _"I make good product decisions with AI, I don't trust AI blindly, and I own quality. Here is proof, from this very site."_

The simulation serves that message. Every chapter is one decision the candidate really faced. The visitor faces it first, then sees what the candidate did, with sources. That reveal is where a reason to hire appears, **one per chapter**, not all at the end.

**Challenging the brief's 8-step chapter structure.** Eight beats in each of five days makes 40 beats. A recruiter will not stay for that. I compress it to **four beats** per chapter, and every one of the eight steps still has a place:

| Beat              | Covers brief steps                         | Length                                       |
| ----------------- | ------------------------------------------ | -------------------------------------------- |
| **Title card**    | 1 chapter opening                          | ~3 s, once, skippable                        |
| **The situation** | 2 context, 3 challenge, 4 demonstration    | one screen, learned by one safe click        |
| **The decision**  | 5 decisions, 6 consequences on the product | the core interaction                         |
| **The proof**     | 7 reflection, real decision, 8 transition  | your plan beside mine, then the next chapter |

## 3. Three distinct creative directions

### A. «Гранки» / The Living Proof (recommended)

The product page is centre stage, always visible: beside the story on desktop, pinned above it on phones. The visitor acts on the product itself. They:

- pull brief lines into the page;
- hand blocks to an AI;
- catch a bug with a red pencil;
- wipe quality onto the page;
- sign the proof for print.

A physical strip of 30 hours fills and spills. Each chapter ends with a proof sheet, where the candidate's real decision is revealed beside the visitor's, with РЕАЛЬНО sources.

- _Strength:_ the product MOX is judging is literally the protagonist. It is learned by doing, works on phones, and reuses the verified engine and preview.
- _Risk:_ the composition must stay calm while many things change. Hence one orange highlight at a time.

### B. «Монтаж» / Director's Cut

Each chapter is a short scroll-driven film. Animated typography tells the real story (the sessions, the real Back-loop bug), and the film stops at one or two decision points. Consequences are shown as alternate "takes".

- _Strength:_ the most cinematic and emotional option.
- _Risk:_ the visitor watches more than acts. That breaks MOX requirement 2 in spirit, is heavy on motion for reduced-motion users, and is hard to make feel good on mobile.

### C. «Студийный стол» / The Studio Desk

A tactile tabletop:

- 30 hour tokens as chips;
- features as index cards;
- Codex, Claude Code and ChatGPT as three desk colleagues you hand cards to;
- the release as a stamp.
- _Strength:_ very tangible and playful.
- _Risk:_ it relies on drag and drop, which is weak on accessibility and phones, and it drifts toward a game (D-003 forbids scores and game feel).

### Considered and rejected: «Стендап» / morning stand-ups with the candidate

A chat with the candidate each morning would be warm. It would also require writing dialogue he never said, which is fabrication. Rejected.

## 4. Recommendation: A, with B's openings and C's tactility

**Direction A** keeps the product at the centre, keeps the visitor in control, and turns the honesty labels into reveals. It borrows two things from the others:

- **from B:** short, once-only, skippable typographic chapter openings;
- **from C:** physical hours (the strip) and handing work to named colleagues, without requiring drag.

It is achievable in nine hours because it reuses the engine, run codec, preview blocks and checks.

## 5. Narrative from homepage to finale

Chapters are a narrative, not a calendar. Each chapter's proof sheet states the real date and records. Almost everything happened on 2 December 2026.

| Chapter                    | Visitor does                                                                                         | Product transforms                                                     | Real reveal (sources)                                                                                                      | Reason to hire                                     |
| -------------------------- | ---------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------- |
| **Cold open**              | Reads three lines; watches the page assemble itself                                                  | The mini-site builds in ~5 s                                           | "This site is the product" (D-002)                                                                                         | —                                                  |
| **1 Обещание** (scope)     | Pulls MOX requirements into the page; is tempted by six ideas                                        | Blocks arrive; the ruler spills past 30 h                              | Kept none of the six; static app, no secrets (D-006, D-038…D-043); model week 8 h build, 17.5 h review and quality (D-045) | Cuts scope before it eats review time              |
| **2 Команда** (delegation) | Hands each block to Codex, Claude Code or ChatGPT, or keeps it                                       | AI-built blocks appear faster but hatched «не проверено»; hours shrink | Real roles (D-008); Codex implemented, Claude Code reviewed; owner deploys and approves (s-2026-12-02-11, D-045)           | Uses AI to go faster without giving away ownership |
| **3 Ошибка** (review)      | Presses Back _inside the mini-site_ and is trapped in the loop; then finds the line in the real code | The loop breaks when the line is fixed; unreviewed AI blocks crack     | The real P0 Back-loop: Claude Code caught it, `19b53ce` fixed it (D-037, s-2026-12-02-07, -08, -09)                        | Doesn't trust AI output blindly                    |
| **4 Отделка** (quality)    | Wipes each quality layer across the page (before/after) and spends the remaining hours               | Typography, mobile grid, focus and motion visibly switch on            | Five layers implemented; 832/0 DOM check (s-2026-12-02-18)                                                                 | Owns quality, measured, not claimed                |
| **5 Выпуск** (release)     | Runs the real DOM checks as a scan line; fixes or accepts; signs the proof                           | Red-pencil marks on the page; a stamp; the page goes live              | Real checks; the owner's Samsung test (s-2026-12-02-11)                                                                    | Ships with known risks named                       |
| **Finale «Пять гранок»**   | Sees their five proofs fanned beside the candidate's five                                            | —                                                                      | Three reasons collected along the way; the approved personal note; contacts                                                | All three, each with its proof                     |

## 6. Strongest opportunities for meaningful motion

Each of these explains something; none is decoration.

1. **The block arrives where it lives.** A click outlines the new block on the page and scrolls the page to it. _Built in the prototype._
2. **Hours as matter.** Each segment grows into the strip, the 30-hour line is fixed, and overflow spills in orange hatching. The dashed "with AI" marker foreshadows Chapter 2. _Built._
3. **The reveal as a stamp,** with the visitor's plan and the author's plan on two rulers, and a «Ваша / Моя» page toggle. _Built._
4. **Hatching for "built by AI, not reviewed",** which cracks in Chapter 3 if left unreviewed.
5. **The trapped Back button.** The visitor feels the real bug before reading about it.
6. **A before/after wipe** for each quality layer.
7. **A scan line** sweeping the page for the real DOM checks, then red-pencil marks.
8. **Sign to print:** the release stamp, then the proof slides into the finale's fan of five.

Rules: every animation is under 1 s or skippable, nothing loops, reduced motion shows the final state at once, and nothing gates input.

## 7. What the prototype demonstrates (`#/p73`, `#/p73/1`)

- **Cold open.**
  - Three typographic lines end on the promise «Я предлагаю вам неделю на моём месте».
  - The real mini-site assembles itself beside them, with a «Собрать ещё раз» control.
  - The start button and the recruiter shortcut («Сразу к разбору проекта», to AI Workflow) are on the first screen at 1366×768 and at 375 px.
- **Chapter title card** «Обещание»: a large type composition, shown once. Returning visitors skip it.
- **Brief.** Six lines: five MOX requirements, paraphrased, plus one of the author's own. Clicking a line adds its block to the page and its hours to the strip. «Добавить все сразу» does all six at once.
- **Ideas.** Six pinned notes. Toggling them changes the page and the strip immediately, and a live message states the consequence in hours. Any choice can be undone.
- **Proof.**
  - The visitor's plan is shown first, then the reveal «Я не взял ни одной из шести идей», with РЕАЛЬНО and links to the decisions.
  - The model-week fact is marked МОДЕЛЬ.
  - A personalised verdict follows, then reason to hire № 1 and the real chronology note.
  - The visitor's ruler and the author's ruler appear side by side, with a «Ваша / Моя» page toggle.
- **Transition** to Chapter 2 «Команда». Its link opens the **current** Day 2 with the visitor's plan, through the real run codec.
- **Continuous journal.** Every decision is logged as a line.
- **Phones.** The ruler and a compact page stay pinned above the story, so the result of every tap stays visible.

**Verification on this branch:**

- `e2e/p73-prototype.spec.ts`: 6 tests × desktop and mobile Chromium, covering the flow, the hand-off, returning visitors, reduced motion, and no horizontal scroll at 320 and 375 px.
- `src/p73/story.test.ts`: every cited decision and session exists; «none of the six» matches `kept: false` in D-038…D-043; the model week matches D-045; the hand-off decodes as a valid Day 2 run.

**Not in the prototype:** URL persistence for prototype phases, Chapters 2–5 and the finale.

## 8. Parallel implementation plan for today (≈ 9 h, until 21:00 Warsaw)

**Hour 0–0.5: owner decision.** The owner tries `#/p73`, picks a direction, and approves or rewrites reason № 1.

**Hour 0.5–1.25: shared contract (Claude Code), then freeze.**

- Move `src/p73` to `src/chapters/`.
- Freeze the APIs of `ChapterTitle`, `Stage`, `HourRuler`, `Reveal` (with the evidence-ref test), `Journal` and a `chapters.ru.ts` copy file.
- Chapters map onto the existing `#/day/N?run=` routes, so URL persistence, sharing, guards and Back behaviour are unchanged.

**Hours 1.25–6: parallel work, with disjoint files.**

| Codex                                                                                                                   | Claude Code                                                                                                        |
| ----------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------ |
| Chapter 3 «Ошибка»: the trapped-Back interaction on the real Release excerpt, plus hatch-cracking for unreviewed blocks | Opening and Chapter 1: productionize the prototype on the real routes                                              |
| Chapter 5 «Выпуск»: scan line over the real preflight, red-pencil findings, the sign-to-print stamp                     | Chapter 2 «Команда»: hand blocks to three colleagues; hatching for unreviewed AI work                              |
| Engine and URL integration; `Day.tsx` and `App.tsx` wiring; e2e for the journey, release and finale                     | Chapter 4 «Отделка»: before/after wipe for each layer                                                              |
| —                                                                                                                       | Reveal content for all chapters, with an evidence test for each claim; finale «Пять гранок» with the three reasons |

**Hour 6–7: integration** on one branch, then the full check suite.

**Hour 7–8: human usability session.** Three to five people who have never seen the site (see §9). Each session is recorded with think-aloud.

**Hour 8–9: fixes from the session.** Then an independent cross-review: Codex reviews mine, I review Codex's. The owner decides on merging.

**Cut line, if behind at hour 5:**

- Chapter 4 keeps today's layer toggles, inside the new frame.
- The finale keeps today's comparison and adds the three collected reasons.
- Chapters 1, 2, 3 and 5 are not cut.

## 9. Human usability acceptance criteria

**Who:** at least 3, ideally 5, people who have never seen the site, are not on the team, and are not developers. They test on their own phone or laptop and think aloud. A facilitator times each step and asks nothing until the end.

| #   | Criterion                                                                      | Target                               |
| --- | ------------------------------------------------------------------------------ | ------------------------------------ |
| U1  | First meaningful action after pressing Start, with no help                     | ≤ 20 s for every tester              |
| U2  | After Chapter 1, can say in their own words _what_ they are building and _why_ | ≥ 4 of 5                             |
| U3  | "What do I do now?" stalls longer than 10 s                                    | ≤ 1 per tester for the whole journey |
| U4  | Can point to what their last click changed on the page                         | 5 of 5, at least once per chapter    |
| U5  | Finishes the journey; median time                                              | 5 of 5 finish; median ≤ 9 min        |
| U6  | Unprompted, names ≥ 3 reasons to work with the candidate after the finale      | ≥ 4 of 5                             |
| U7  | Can tell a real event from a modelled one when asked at one reveal             | ≥ 4 of 5                             |
| U8  | "Would you show this to a colleague?" and an overall 1–10 rating               | median ≥ 9; no score below 8         |
| U9  | The recruiter path reaches AI Workflow from the first screen                   | ≤ 1 click, every tester              |
| U10 | A returning visitor never repeats a title card or the opening animation        | verified by e2e                      |

The existing automated gates are kept: no horizontal scroll from 320 to 1920 px, 44 px targets, reduced motion, keyboard-only completion, the CSP, the secret scan, strict validation, and evidence validity.

## 10. Owner decisions needed

1. **Direction:** A, as recommended, or another.
2. **Copy for reason № 1:** «Я сокращаю объём раньше, чем он съест время на проверку.» This is written in your voice and is a draft until you approve it.
3. **Scope for today:** the full plan in §8, or the cut line.
4. **Usability testers:** who can test between hours 7 and 8.
