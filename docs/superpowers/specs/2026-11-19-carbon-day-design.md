# A Day in Your Carbon Life — Design

Date: 2026-11-19. Status: draft for approval.

## 1. Intent and why

A class project for a geology course (science communication). A group of three presents it live in under 5 minutes, on a 1920×1080 classroom projector, driven by one teammate with the keyboard while all three speak. It answers: **"Where does the carbon in a typical day go, and how does it change the climate?"** Class concept: the carbon cycle (fluxes, sinks, feedbacks). Human emissions are a flux faster than natural sinks can absorb.

The source of truth for content and behavior is the team's spec folder, copied into this repo at `source/` (see §5):
- `source/SPEC.md`: flow, architecture, rubric mapping, demo mode, acceptance criteria. **This design does not repeat the spec. It adds the visual world, the character, and the decisions the spec left open.** Where this doc and SPEC.md conflict, this doc wins (conflicts are listed in §9).
- `source/js/data.js`: every number, every line of on-screen copy, every source. Nothing on screen is invented.
- `source/SOURCES.md`, `source/PRESENTATION.md`: citations and the talk plan.

The user's own requests that shape the design:
- A recurring character, **Spencer**, a college student. Same face and look throughout. He waves at the viewer on the title screen and does the moving in every scene.
- **Very colorful and vibrant.**
- **Click-through**: Start, then every click goes to the next scene until the end. Not a long scroll.
- **Must not look "AI vibe coded."**

## 2. Goals, non-goals, anti-goals

**Goals**
- Every rubric technique in SPEC §0 is visible and easy to point at live.
- Classmates at the back of the room can read everything.
- The presenter can drive the whole thing with arrow keys (`?demo=1&manual=1`) and it never stalls.
- Spencer reads as the same person in every scene.
- The carbon cycle is visible all the time, because the stage *is* the diagram.

**Non-goals**
- No new science content, numbers, or sources beyond `data.js`.
- No accounts, analytics, back end, or share card (the share card stays a SPEC stretch item, not in scope).
- No dark-mode toggle. The sky already runs from morning to night.

**Anti-goals (a failure even if it technically works)**
- The generic explainer look: smooth gradient sky, glossy vector blobs, centered headline over a pill button, glowing edges, glass.
- A busy stage that buries the numbers. The kg counter and the current choice always win the eye.
- Any number on screen that doesn't trace to `data.js`.
- Needing the internet on presentation day.

## 3. Constraints

- Plain HTML, CSS and JS, no build step, using the file structure in SPEC §2, plus `js/spencer.js` and `js/stage.js` (§6.7).
- **Fully offline:** fonts self-hosted as woff2 in `/fonts`; GSAP 3.12.5 vendored as `/vendor/gsap.min.js` (MIT/standard GSAP license, free for this use). No CDN, no external requests at runtime. Source links in the footer are ordinary outbound links.
- Works at 390 px and 1920 px. Body text ≥ 20 px at 1920. Keyboard accessible. `prefers-reduced-motion`: fades instead of drifting particles, and Spencer snaps between poses instead of animating.
- Event contract from SPEC §2 (`carbon:choice`) kept as is.
- Opens by double-clicking `index.html` (file://) as well as from a static server. So no ES-module imports that file:// would block: classic `<script>` tags in dependency order, sharing `window.CARBON_DATA` and a small `window.Carbon` namespace.

## 4. Approaches considered

| | Approach | Trade-off |
|---|---|---|
| A | Hand-built SVG + CSS/Web Animations, no libraries | Fewest dependencies; all timing hand-tuned |
| **B (chosen)** | **Same hand-built SVG world, animated with GSAP timelines (vendored locally)** | Smoother chained motion (puffs, sinks, bathtub fill, pose changes) with less custom code; one vendored dependency |
| C | Photographed or scanned paper textures as rasters | Most tactile, but needs the user to make assets, makes files heavier, and complicates recoloring the sky |

The user picked **B**. GSAP is vendored, not loaded from a CDN, so the offline constraint holds.

The visual world was chosen through a direction round (cut-paper stage, comic strip, build instructions, and the category standard). The user picked **Cut-paper stage**.

## 5. Repo layout

```
/index.html
/css/style.css
/fonts/*.woff2                 self-hosted faces (§6.3)
/vendor/gsap.min.js            GSAP 3.12.5
/js/data.js                    copied from source/js/data.js, plus the additions in §8
/js/state.js /js/scenes.js /js/cycle.js /js/bathtub.js /js/counter.js
/js/glossary.js /js/results.js /js/demo.js     (per SPEC §2)
/js/spencer.js                 Spencer rig + pose library
/js/stage.js                   paper stage: layers, sky by time, puff layer
/source/                       verbatim copy of the team's spec folder (read-only reference)
```

## 6. What was decided

### 6.1 Viewer stance
**You play as Spencer.** All `data.js` copy stays word for word ("Every choice you make…", "Your day: …"). Spencer is the body you're steering. One new line introduces him on the title screen (§8).

### 6.2 The world: a cut-paper stage that *is* the carbon cycle
One persistent stage fills the viewport behind every step. It's built from flat layers of "construction paper": solid, saturated fills with slightly irregular, hand-cut and torn edges (drawn as SVG paths with a small random wobble, **not** CSS `clip-path` polygons), each layer casting a real offset-and-blur shadow onto the one behind. Paper grain comes from a subtle SVG `feTurbulence` noise filter applied to the paper layers.

Reservoirs map to fixed stage regions (SPEC §4):
- **Atmosphere:** the sky, top ~55%.
- **Land and forests:** green hills with paper trees, left and centre.
- **Ocean:** a blue paper strip with drawn wave lines, right.
- **Fossil fuels:** a brown underground band with black seams across the bottom. It carries the one-way "out" arrow and the `fastFlux` callout when that moment comes.

Each reservoir has a small paper tag (LAND, OCEAN, FOSSIL FUELS, ATMOSPHERE). Hovering, focusing or tapping a tag shows its glossary term (sink, source, fossil fuels).

**Sky by time of day** (SPEC stretch item, now core because it carries the vibrancy): the sky paper is recolored per scene, as flat colors swapped with a quick paper-slide transition, not gradients. Rough targets, finalized in build: 7:00 peach, 8:30 warm yellow, 12:30 bright blue, 2:00 blue, 6:30 sunset orange and pink, 10:30 deep indigo with paper stars. The results and later steps stay at night-indigo, or at a neutral "after the day" sky (builder's call).

**Palette direction:** saturated construction-paper hues: coral, tangerine, sunflower, teal, grass green, cobalt, plus near-black ink `#1d1a2f`. Text never sits directly on a busy area; it sits on cut paper labels (off-white or sunflower) with dark ink, meeting WCAG AA. The off-white label paper is a component, not the page ground: the ground is always the colored stage.

### 6.3 Type
- **Display:** Bagel Fat One. Chunky and rounded, like letters cut from paper. Used for the title, the scene clock, and the kg counter.
- **Text and UI:** Figtree (500/700/800).
- Both self-hosted. The builder may substitute faces only with the user's agreement.

### 6.4 Spencer
- **Look (fixed for every scene):** warm brown skin, short curly black hair, coral hoodie with off-white drawstrings, sunflower-yellow backpack, navy jeans, white sneakers with a yellow stripe, rosy cheeks, big friendly smile. The face is drawn in ink on the paper head.
- **Construction:** one SVG rig in `spencer.js`. Body parts are separate paper pieces grouped at joints (neck, shoulders, elbows, hips, knees), with **visible brass brad pins** at the pivots, like a real paper puppet. A pose is a named set of joint angles plus optional props. GSAP tweens between poses with a slight overshoot, like a paper limb settling. This guarantees one consistent Spencer.
- **Poses and props per step:**
  - Hero: wave loop (forearm rocks on the elbow brad).
  - Shower: under a paper showerhead. Steam puffs for hot choices, a shiver for the cold rinse.
  - Commute: car (driving alone), car with a second passenger (carpool), bus window (bus), bike or walking cycle (bike/walk).
  - Lunch and dinner: at a table holding the chosen food (burger, chicken sandwich, bowl; plain plate variants for dinner).
  - Study: at a desk with the chosen setup (heater + gaming PC, desktop + monitor, laptop).
  - Bedtime: on the couch with TV + console, or in bed with a laptop, then asleep.
  - Results onward: Spencer stands at the side of the stage reacting (pointing at the counter, looking up at the sky). He stays present but not centre stage.
- Props are also paper pieces in the same style.

### 6.5 Flow and navigation
- **Stepped, click-through.** One step fills the viewport. A "Next" control (and Space / Right arrow for everyone, not just demo mode) advances. Back with Left arrow or a Back control.
- Steps: Hero → Shower → Commute → Lunch → (autoplay: Study → Dinner → Bedtime, ~3 s each, with Skip) → Results → Where it went → Bathtub → Feedback loops → Swap it → Takeaways and closing. The footer (Sources and methods, About) opens as a panel from a persistent small link.
- In choose scenes, picking a choice immediately plays the consequence (Spencer acts it out, puffs spawn, the counter ticks up), then Next becomes primary. Number keys 1–4 pick choices.
- Demo mode follows SPEC §7 (`?demo=1`, `?demo=1&manual=1`, step indicator only in demo mode), with sub-steps as decided in §6.12.
- **Back moves the view, not the picks** (design call). In normal mode, going back to a choose scene shows the current pick highlighted, and choosing again replaces it (puffs added or removed to match). In demo mode, every step N has a deterministic state: the result of replaying `demoScript[0..N]`. Left and Right always land on exactly that state, so a stray key press can never leave the counter off the numbers the speakers say (12.1 kg before the swaps, 2.2 kg after). R resets to step 0.

### 6.13 Demo-mode stepping (user decision)
- In `?demo=1&manual=1`, **each Right-arrow press reveals the next caption or item**: the bathtub's 5 `analogy.steps` and the 3 `feedbacks` items are sub-steps. Left steps back through them the same way.
- The indicator keeps the 12 top-level `demoScript` steps ("8 / 12") plus small dots for sub-steps within the current step.
- The autoplay block (study, dinner, bedtime) plays on its own at about 3 s per scene; one Right press skips to the end of it.
- In automatic `?demo=1`, sub-steps advance on the 3 s timer.
- Normal visitors step through the same sub-steps by clicking Next.

### 6.12 Fast-flux callout
The `fastFlux` line appears in **Where it went** (design call): the fossil band's one-way arrow lights up and the callout card attaches to it, before the puffs regroup into the sinks. That puts it in Person B's science section, next to the 50/29/21 split. The commute scene's concept tag ("Fossil flux") also shows a brief version: the arrow pulses with no text.

### 6.6 Screen composition (1920 and 390)
- **1920:** the stage fills the screen. A **content card** (cut paper, label grid) sits on the left third: clock, scene title, concept tag, narrative, the choices, the "where it goes" caption, quip, estimate marker, and "How we calculated this". Spencer and the action play in the centre and right of the stage. The **kg counter** is fixed top-right, large (Bagel Fat One, cut-paper label), with the miles equivalency under it.
- **390:** the stage becomes the top ~45% of the screen (cropped to Spencer plus the sky above him, with the reservoirs scaled). The content card sits below it, full width. The counter is pinned to the top-right corner of the stage. No horizontal scroll.
- **Label grid** (one strict structure for every choice card): `[label] [kg value] [estimate marker if modeled]`, aligned in the same columns across all scenes.

### 6.7 Carbon puffs (the cycle diagram's particles)
- A choice spawns grey paper CO2 puffs (small torn circles, some labelled "CO₂") from the activity, in proportion to kg. The builder picks the kg-per-puff scale so the demo day (~12 kg) gives a readable crowd, roughly 25–40 puffs, with a small minimum shown for non-zero choices.
- Puffs **drift up and stick in the sky** and stay there for the rest of the day, so you can see emissions build up.
- **Where it went:** the puffs regroup. 29% peel down into the ocean, 21% into the trees on land, and 50% stay and pile up in the sky. Labels show the shares from `fate`.
- **Swap it:** changing a pick removes or adds puffs to match the new total, visibly.
- Reduced motion: puffs fade in at their resting places instead of drifting.

### 6.8 Bathtub (SPEC §5)
A paper bathtub slides onto the stage, centre, in front of the landscape, with Spencer beside it. Faucet = emissions (stream width from today's total), drain = sinks (50% of inflow), water level = atmospheric CO2. Five `analogy.steps` captions are stepped one per click (3 s in demo autoplay). Clog step: a paper wad narrows the drain. In Swap it, the stream visibly narrows.

### 6.9 Feedback loops
A paper circular arrow, drawn as three cut-paper segments, rotates slowly on the stage. Each of the three `feedbacks` items is a label at one segment, revealed in turn, alongside `fate.sinksWeakening`.

### 6.10 Results, swap, takeaways
- Results card: the headline template, equivalencies (miles, gallons), a breakdown bar (paper strips, one per scene, colored per scene, widths proportional to kg), the biggest lever, and the benchmark with its caveat (always shown together).
- Swap it: all six scenes listed using the label grid. Changing any choice updates the counter, the puffs, the bathtub stream and the breakdown bar live.
- Takeaways and closing line on a final card. Spencer waves goodbye with the hero wave pose, reused.

### 6.11 Motion grammar
"Paper on a stage": things slide in from off-stage edges and settle with a small overshoot, and layers lift (the shadow grows) when interactive and hovered. One authored moment per step, not scattered effects. Durations around 300–600 ms for UI, 1–2 s for puff drift.

## 7. Accessibility
- Every choice is a real `<button>`; the card uses headings in order; there's a live region for counter changes.
- The decorative SVG stage is `aria-hidden`, but the reservoir tags are focusable buttons with glossary tooltips.
- Visible focus ring styled as a paper outline. Contrast AA on all text.
- Reduced motion as in §3.

## 8. Additions to data.js (new copy, clearly marked)
- `copy.hero.meet: "Meet Spencer. Today, you're him."` (marked `// NEW: approved in design, 2026-11-19`).
- `about.credits` stays a TODO until the team gives names. Show it as "Team credits coming soon", not invented names.
- Any other missing *content* string (a fact, number, or explanation) becomes a marked `TODO`, per the spec rule.
- **Interface text is not content** (design call): button labels (Start is already in data.js; Next, Back, Skip, Close), section titles for Where it went / Carbon bathtub / Feedback loops / Swap it, reservoir tags (Atmosphere, Land, Ocean, Fossil fuels), "How we calculated this", "Estimate", "Sources and methods", "About this project". The builder writes these, plain and short, and puts them in a new `copy.ui` block in data.js marked `// NEW: UI labels`, so all visible text still lives in data.js. Section titles reuse existing data.js wording where it exists (e.g. `analogy.title`, SPEC's "Where it went", "Swap it").
- **Bus range line:** add `copy.busRange: "0.5 to 2.1 kg depending on how full the bus is"` (wording from SPEC §3, values from `busKgPerPassengerMile` and the FTA high estimate), marked NEW. Show it as a note on the bus choice and in Swap it.

## 9. Where this design overrides SPEC.md
- Hero subtitle: unchanged copy, plus the new `meet` line.
- Sky by time of day is promoted from stretch to MVP.
- Two extra JS files (`spencer.js`, `stage.js`) and the `/fonts`, `/vendor` folders.
- GSAP is vendored rather than loaded from a CDN.
- Space and Right arrow advance in normal mode too, not only demo mode.

## 10. Left to the builder
- Exact hex values within the palette direction, exact sky colors per time, and the paper-wobble amount.
- kg-per-puff scale (within §6.7's target), puff placement and stacking.
- Exact pose angles, prop drawings, and transition timings within §6.11.
- Breakdown-bar colors per scene.
- The sky color for post-day steps.
- How the "How we calculated this" toggle and the estimate marker look, within the paper language.

## 11. Acceptance
SPEC §9 in full, plus:
- Spencer looks identical (face, outfit) in every step.
- Runs with the network disabled, including fonts.
- Opens from file:// and from a static server.
- No CSS clip-path polygons for organic edges; no gradients in the stage.
