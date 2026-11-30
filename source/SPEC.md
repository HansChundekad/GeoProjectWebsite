# A Day in Your Carbon Life: Build Spec (v3)

**Hand Claude Code this whole folder:**
- `SPEC.md`: this file, the build plan.
- `js/data.js`: all content, numbers, on-screen copy, and sources.
- `SOURCES.md`: citations and caveats.
- `PRESENTATION.md`: class presentation plan. For the team, but it explains why demo mode exists.

**Rule:** do not invent numbers, links, facts, or on-screen text. Everything the user reads comes from `data.js`. If something is missing, add a clearly marked `TODO` in `data.js` rather than making it up.

- **Guiding question:** "Where does the carbon in a typical day go, and how does it change the climate?"
- **Class concept:** the carbon cycle, meaning fluxes, sinks, and feedbacks. Human emissions are a flux faster than natural sinks can absorb.
- **Audience:** college students.
- **Format:** interactive single-page site, about 2.5 minutes of play.
- **Presented:** in under 5 minutes by 3 people. Every member speaks, and the site's key components are highlighted live.

## 0. What the grading rubric needs from the site
The project must communicate a class concept, be understandable to college students, and visibly use science-communication techniques. Each technique below must be present and easy to point at during the presentation.

| Technique (rubric) | Where it lives on the site |
|---|---|
| Storytelling | The "day in the life" structure, 7 AM to bedtime, with clock and sky changes |
| Analogy | The **carbon bathtub** (section 5) and everyday comparisons ("= X miles driven") |
| Clear visuals | Live carbon cycle diagram with particles; breakdown bar; bathtub animation |
| Simplified but accurate | Plain-language tooltips; "How we calculated this" toggles; estimate markers; cited sources |
| Engagement | User makes choices; instant feedback; "Swap it" simulator; light humor (`copy.quips`) |
| Class concept named | Each scene shows a small concept tag (Source, Fossil flux, Land use, Sink, Feedback loop) from `copy.conceptTags` |

An **About this project** panel (footer link, content in `about`) states the concept, audience, and techniques, so the team can show it while presenting.

## 1. Flow
1. **Hero:** text from `copy.hero`. Clock at 7:00 AM; empty carbon cycle diagram in the background.
2. **Scenes 1-3 are interactive** (`mode: "choose"`): shower, commute, lunch. The counter, diagram, concept tag, and "where it goes" caption react immediately.
3. **Scenes 4-6 autoplay** (`mode: "auto"`): study, dinner, bedtime, one scene about every 3 seconds using each `default`. Same animations. Skip button available.
4. **Results:** total, equivalencies, breakdown bar, biggest lever, benchmark with caveat (`copy.results`, `benchmark`).
5. **Where it went:** the total splits into atmosphere 50% / ocean 29% / land 21% (`fate`).
6. **The carbon bathtub:** analogy animation (section 5, `analogy`).
7. **Feedback loops:** looping explainer (`feedbacks`, `fate.sinksWeakening`).
8. **Swap it:** user changes any pick, including autoplayed ones, and totals, diagram and bathtub update.
9. **Takeaways and close** (`copy.results.takeaways`, `copy.results.closing`).
10. **Footer:** Sources and methods (all `sources`, each choice's `calc` behind "How we calculated this"), plus the About panel.

Total is always recomputed from `picks`.

## 2. Architecture
Vanilla HTML, CSS and JS, no build step. SVG for the diagram and the bathtub. GSAP is optional via CDN with a pinned version. Must work at 390 px and 1920 px (projector), be keyboard accessible, and respect `prefers-reduced-motion` (fades instead of particles). Tooltips work on hover, focus, and tap.

```
/index.html
/css/style.css
/js/data.js        <- DONE. Content source of truth.
/js/state.js       <- picks{}, totalKg (recomputed), step index, autoplay timer
/js/scenes.js      <- renders scenes; choose vs auto modes; concept tags; quips
/js/cycle.js       <- SVG carbon cycle + particles + fate split
/js/bathtub.js     <- bathtub analogy animation
/js/counter.js     <- animated total + equivalencies
/js/glossary.js    <- tooltips
/js/results.js     <- breakdown, lever, benchmark, swap simulator, feedback loops
/js/demo.js        <- presenter / demo mode (section 7)
```
Event contract: `window.dispatchEvent(new CustomEvent("carbon:choice", {detail:{sceneId, choiceId, kg}}))`. `cycle.js` and `bathtub.js` listen.

## 3. Content summary (values live in data.js)

| Scene | Mode | Choices (kg CO2) | Concept tag |
|---|---|---|---|
| 7:00 Wake up | choose | 10-min shower 0.76 / 4-min 0.30 / cold rinse 0 | Source |
| 8:30 Commute (8 mi round trip) | choose | Drive alone 3.20 / carpool 1.60 / bus 0.53 / bike or walk 0 | Fossil flux |
| 12:30 Lunch (quarter-pound serving) | choose | Beef burger 6.78 / chicken 0.68 / pea and bean bowl 0.11 | Land use and lost sinks |
| 2:00 Study (4 h) | auto | heater + gaming PC 2.48 / desktop 0.38 / laptop 0.07 (default desktop) | Source (power plants) |
| 6:30 Dinner | auto | beef 6.78 / chicken 0.68 / plant-based 0.11 (default chicken) | Land use and lost sinks |
| 10:30 Bedtime | auto | 3 h TV + console 0.28 / 1 h laptop 0.02 (default TV + console) | Source (power plants) |

- **Bus:** show the range ("0.5 to 2.1 kg depending on how full the bus is"); see `busKgPerPassengerMile` notes.
- **Honest framing on screen:** a 113 g serving is assumed; shower and electricity are modeled (estimate marker); the site covers part of a day, not housing, flights, or purchases.
- **Equivalencies:** miles driven (kg divided by 0.400) and gallons of gasoline (kg divided by 8.887).
- **Expected demo numbers:** about **12.1 kg** (about 30 miles) with long shower, drive, beef and the autoplay defaults. After swapping to bike and the plant bowl: about **2.2 kg**, roughly 82% lower.

## 4. Carbon cycle diagram
Reservoirs: Atmosphere (top), Land and forests (left), Ocean (bottom), Fossil fuels underground (right).
- Each choice spawns particles proportional to kg, flowing from the activity icon to the atmosphere.
- Fossil box has a one-way arrow out, with the `fastFlux` callout (IPCC: at least 10 times faster than any time in 800,000 years).
- **Where it went:** particles peel off to ocean (29%) and land (21%); 50% stays and piles up in the atmosphere.
- Hover any reservoir for its glossary term (sink, source, fossil fuels).

## 5. The carbon bathtub (analogy, required by the rubric)
A simple SVG bathtub shown after "Where it went". Content and steps are in `analogy`.
- **Faucet** = emissions. Stream width scales with the user's daily total.
- **Drain** = sinks (ocean + land), fixed at 50% of the inflow.
- **Water level** = CO2 in the atmosphere. It rises because inflow is greater than outflow.
- **Clog** step: show the drain narrowing, tied to `fate.sinksWeakening` (land sink reduced about 25%, ocean about 7%).
- **Swap it** step: when the user swaps choices, the faucet visibly narrows and the level rises more slowly.
Step through the five `analogy.steps` captions, one per click or every 3 seconds in demo mode.

## 6. Results, feedbacks, takeaways
- Headline and lever text come from the `copy.results` templates.
- Benchmark: about 40 kg CO2 per person per day (U.S., 2025), always shown with `benchmark.caveat`.
- Feedback loop: three `feedbacks` items around a looping circular arrow.
- Takeaways and closing line come from `copy.results`.

## 7. Presenter / demo mode (needed for a reliable class presentation)
- `?demo=1` runs `demoScript` from `data.js` automatically: long shower, drive, beef, then autoplay, results, where it went, bathtub, feedbacks, and the swap to bike and plant bowl.
- `?demo=1&manual=1` waits for the presenter. **Right arrow or Space** goes to the next step, **Left arrow** goes back, **R** restarts.
- Show a small, unobtrusive step indicator ("4 / 12") in demo mode only.
- Normal visitors (no query string) get the regular interactive experience.
- The team will screen-record `?demo=1` as a backup clip in case the live demo fails, so it must play cleanly at 1920 x 1080.

## 8. Build order
**MVP (all needed for the presentation):**
1. Layout and data wiring.
2. Scenes 1-3 choose and 4-6 autoplay, with concept tags.
3. Counter and equivalencies.
4. Cycle diagram with particles and the where-it-went split.
5. Bathtub analogy.
6. Results with lever and benchmark.
7. Feedback loops.
8. Swap it.
9. Glossary tooltips.
10. Sources footer and About panel.
11. Demo mode.

**Stretch:** sky gradient by time of day, quips animation polish, share card, dark mode.

## 9. Acceptance
- Plays start to finish in about 2.5 minutes, with no console errors.
- `?demo=1&manual=1` can be driven entirely with the keyboard.
- Changing any earlier pick updates the total, diagram, and bathtub.
- Every number on screen traces to `data.js`. `modeled` items show an estimate marker and their assumptions.
- Every rubric technique in section 0 is visible without hunting.
- Text is readable from the back of a classroom at 1920 px (body at least 20 px, total counter large).
- Works at 390 px and 1920 px and respects reduced motion.

## 10. Kickoff prompt for Claude Code
> "Read SPEC.md, SOURCES.md, PRESENTATION.md and js/data.js. Build the MVP in section 8 using the file structure in section 2. Do not change numbers, facts or copy in data.js; render them. Check at 390 px and 1920 px, test ?demo=1 and ?demo=1&manual=1, and confirm every item in section 9."
