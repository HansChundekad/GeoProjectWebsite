CONTENT REPORT: A Day in Your Carbon Life
Generated 2026-11-30. No site code was changed for this report. Text and numbers below were captured from the running page (Chrome, offline, file://) by a read-only script. Screenshots are in ./screenshots/ in the project (the spec's "/screenshots/" read as the project folder, not the disk root).

======================================================================
1. DATA FILE INTEGRITY
======================================================================
shasum -a 256 js/data.js
  8f1255d9ae1b981bc9b246fce470e206e1001af89cd3fa0887ab2a727d1a985e   (DIFFERS from expected)
Expected ba4e86844cacb109e282b34081c861c8707eaf4417deea4dad7ab0989aafd520, which matches the untouched original (source/js/data.js and ~/Downloads/carbon-day/js/data.js).

No existing number, fact, source, or sentence was edited. All changes are additions marked NEW, plus one TODO filled in. Full diff (source/js/data.js -> js/data.js):

@@ copy.hero @@
-      quip: "Your alarm barely emits anything. Your shower is another story."
+      quip: "Your alarm barely emits anything. Your shower is another story.",
+      meet: "Meet Spencer. Today, you're him.", // NEW: approved in design, 2026-11-19
+      team: "By Hans Chundekad, Tyler Wu, and Natalie Ferrer" // NEW: provided by the team, 2026-11-29
   Why: the comma is only syntax for the added keys. "meet" is the one intro line approved in the design (you play as Spencer). "team" is the byline the team asked for on the first screen.

@@ copy (after autoplayLine) @@
+    // NEW: wording from SPEC §3; values from factors.busKgPerPassengerMile (0.53 kg) and busKgPerPassengerMileHighEstimate (about 2.1 kg)
+    busRange: "0.5 to 2.1 kg depending on how full the bus is",
   Why: SPEC §3 requires the bus range on screen, but data.js had no string for it. Wording copied from SPEC §3.

+    // NEW: UI labels (interface text, not content; approved in design §8)
+    ui: {
+      next: "Next", back: "Back", skip: "Skip", close: "Close",
+      calcToggle: "How we calculated this", estimate: "Estimate",
+      estimateNote: "Modeled from typical values; see the calculation.",
+      kgUnit: "kg CO₂", counterLabel: "Your day so far",
+      fateTitle: "Where it went", fateIntro: "Your carbon doesn't vanish. Here is where it ends up.",
+      feedbacksTitle: "Feedback loops", swapTitle: "Swap it", swapIntro: "Change any choice and watch the day update.",
+      resultsTitle: "Your day, added up", takeawaysTitle: "Takeaways",
+      breakdownTitle: "Where your day's carbon came from",
+      leverTitle: "Your biggest lever", benchmarkTitle: "For scale",
+      sources: "Sources and methods", about: "About this project",
+      sourcesIntro: "Every number on this site traces to one of these sources. Modeled values show their calculation.",
+      reservoirs: { atmosphere: "Atmosphere", land: "Land", ocean: "Ocean", fossil: "Fossil fuels" },
+      fateLabels: { atmosphere: "stays in the air", ocean: "into the ocean", land: "into plants and soil" },
+      creditsPlaceholder: "Team credits coming soon",
+      restart: "Start the day over",
+      termNames: { flux: "Flux", sink: "Sink", source: "Source", feedbackLoop: "Feedback loop", fossilFuels: "Fossil fuels", co2e: "CO2e" },
+      bathLabels: { faucet: "Emissions", drain: "Sinks", level: "CO₂ in the air" },
+      loopCenter: "Warming",
+      estimateTitle: "This value is an estimate",
+      sourceLabel: "Source",
+      choicesLabel: "Your choices",
+      swapLower: "{pct}% lower than your first day",
+      swapNow: "Your day now",
+      aboutHeads: { concept: "Class concept", audience: "Audience", goals: "Goals", techniques: "Science-communication techniques", credits: "Team" },
+      calcHead: "Every choice, calculated",
+      sourcesHead: "Sources",
+      caveatsHead: "What this leaves out"
+    },
   Why: buttons, headings, and labels the spec requires but data.js does not word. They live in data.js so all visible text still comes from that file. None states a number or a fact. Unused here: resultsTitle, estimateTitle, choicesLabel, creditsPlaceholder (now unused because credits were filled in).

@@ about @@
-    credits: "TODO: team member names and roles"
+    credits: "Hans Chundekad, Tyler Wu, Natalie Ferrer" // NEW: provided by the team, 2026-11-29 (roles not given)
   Why: names provided by the team. Roles were not given, so none are shown.

======================================================================
2. HARDCODED CONTENT (user-visible, not from data.js)
======================================================================
index.html
  L6   <title>A Day in Your Carbon Life</title>  (duplicates copy.hero.title; browser tab)
  L7   meta description "Play as Spencer, a college student, and follow the carbon from one day through the carbon cycle." (search/share preview only)
  L13  aria-label "Carbon cycle stage" (screen readers)
  L25  aria-label "Step controls" (screen readers)
js/app.js
  L44, L277  " →" appended to Next / Skip
  L45        "← " prepended to Back
  L281       demo indicator "{n} / {total}" (e.g. "4 / 12")
  L282       aria-label "{n} of {N}" on sub-step dots
js/scenes.js
  L39  " →" after "Start your day"
  L54  choice key numbers "1" to "4"
  L56  unit "kg" after each choice value; values shown as kg.toFixed(2)
  L61  calc list punctuation ": ", " = ", " kg"
  L75  button text "CO2e" (glossary term; also termNames.co2e in data.js), separator " · ", ": " after "Source"
  L77  " →" after Skip
  L17  source link text = first part of each data.js source label (cut at the first ":" or "(")
js/results.js
  L30  equivalency values (miles = kg ÷ 0.400; gallons = kg ÷ 8.887) — computed from data.js factors
  L34  aria-label "{scene title} {kg} kg, …" on the breakdown bar
  L37  legend values kg.toFixed(2), no unit
  L38  "." after "Your biggest lever"
  L40  benchmark value Math.round(39.7) = 40 (data.js kgPerDay is 39.7)
  L47  "%" on fate shares (computed share × 100)
  L56  parentheses around "(Atmosphere)"
  L88  swap button values kg.toFixed(2), no unit
  L171 " · " between time and title (sources panel)
  L172 " kg" in the sources table
js/counter.js
  L21  "≈ " before the miles equivalency
js/cycle.js
  L49  "CO₂" printed on every third puff
  L143 "%" on stage fate labels
js/stage.js
  L221 reservoir tags shown in UPPERCASE (text from ui.reservoirs)
js/state.js
  L6   KG_PER_PUFF = 0.35 (visual scale only: how many puffs a kg makes; not shown as a number)
css/style.css
  No text content. (::before/::after are empty decorations: tape strips, the bubble tail.)
Derived, not hardcoded: lever saved kg and % of day, swap "% lower", fate counts per reservoir, bathtub stream widths.

======================================================================
3. STEP-BY-STEP WALKTHROUGH — ?demo=1&manual=1 at 1920x1080
======================================================================
Always visible from step 2 on: counter box "Your day so far / {kg} / kg CO₂ / ≈ {miles} miles driven in an average car"; controls "← Back" "Next →" and the indicator; footer "Sources and methods | About this project". Reservoir tags on the stage: ATMOSPHERE, LAND, OCEAN, FOSSIL FUELS (hover/focus/tap shows the glossary term). "CO₂" appears on every third puff.

STEP 1 — hero. Keys: none (page load). Indicator "1 / 12". Shot: screenshots/step-01.png
  Card: "A Day in Your" / "Carbon" / "Life" / "By Hans Chundekad, Tyler Wu, and Natalie Ferrer" / "Meet Spencer. Today, you're him." / "Every choice you make today adds carbon to the air. Let's follow where it goes." / "Start your day →"
  Speech bubble: "Your alarm barely emits anything. Your shower is another story."
  Stage: ATMOSPHERE, LAND, OCEAN, FOSSIL FUELS. Counter: hidden. Puffs: 0.
  Animates: Spencer waves (forearm rocks on the elbow pin); card slides in; bubble pops in.

STEP 2 — shower. Keys: → ×1. Indicator "2 / 12". Shot: step-02.png
  Card: "7:00 AM" | tag "Source" | "Wake up" | "Alarm. Hot shower, or not?" |
   "1 10-minute hot shower 0.76 kg ESTIMATE" | "2 4-minute shower 0.30 kg ESTIMATE" | "3 Quick cold rinse 0.00 kg ESTIMATE" |
   "Heating water burns natural gas (or uses grid electricity). The CO2 goes straight into the atmosphere." | "How we calculated this"
  Bubble: "Long hot showers: great for your mood, less great for the atmosphere."
  Counter: 0.8 kg CO₂, ≈ 2 miles. Puffs: 2.
  Animates: about 0.9 s after arriving, the pick is made (10-minute hot shower highlights); the showerhead, water streaks, and steam appear; Spencer scrubs his hair; puffs rise from the shower and stick in the sky; counter counts up and pulses; sky stays morning peach.

STEP 3 — commute. Keys: → ×1. Indicator "3 / 12". Shot: step-03.png
  Card: "8:30 AM" | tag "Fossil flux" | "Getting to campus" | "Your class is 4 miles away, so 8 miles round trip." |
   "1 Drive alone 3.20 kg" | "2 Carpool (you + 1) 1.60 kg" | "3 Take the bus 0.53 kg / 0.5 to 2.1 kg depending on how full the bus is" | "4 Bike or walk 0.00 kg" |
   "A gallon of gasoline burns into about 8.9 kg of CO2. It leaves the tailpipe and mixes into the atmosphere." | "How we calculated this"
  Bubble: "Parking was impossible anyway."
  Counter: 4.0 kg CO₂, ≈ 10 miles. Puffs: 11.
  Animates: sky shifts to warm yellow; Drive alone is picked; the paper car slides in with Spencer at the window, bobbing; puffs come out of the tailpipe and drift up.

STEP 4 — lunch. Keys: → ×1. Indicator "4 / 12". Shot: step-04.png
  Card: "12:30 PM" | tag "Land use and lost sinks" | "Lunch" | "What's on the plate? (a quarter-pound protein serving)" |
   "1 Beef burger 6.78 kg" | "2 Chicken sandwich 0.68 kg" | "3 Pea and bean bowl 0.11 kg" |
   "Most food emissions come from farming and land use: fertilizer, cattle methane, and cleared forest that can no longer absorb carbon." | "How we calculated this"
  Bubble: "Cows don't drive, but their burps still count."
  Counter: 10.7 kg CO₂, ≈ 27 miles. Puffs: 30.
  Animates: sky shifts to bright blue; table and plate appear, then the burger; Spencer eats (arms move); a large burst of puffs rises from the plate.

STEP 5 — autoplay (study, dinner, bedtime). Keys: → ×1. The three scenes then advance on their own about every 3 s. One more → during autoplay skips to the end. Indicator "5 / 12". Shots: step-05-a-study.png, step-05-b-dinner.png, step-05.png (final)
  5a Card: "2:00 PM" | tag "Source (power plants)" | "You stop choosing, but the day keeps adding up." | "Class and studying" | "Four hours of studying in your dorm." |
     "1 Space heater + gaming PC 2.48 kg ESTIMATE" | "2 Desktop PC + monitor 0.38 kg ESTIMATE" (picked) | "3 Laptop only 0.07 kg ESTIMATE" |
     "Power plants burn coal and gas for much of U.S. electricity (about 58% fossil in 2025), releasing CO2." | "How we calculated this" | "Skip →"
     Bubble: "Your heater works harder than you do during finals."  Counter 11.1, ≈ 28 miles. Next button reads "Skip →".
  5b Card: "6:30 PM" | tag "Land use and lost sinks" | "You stop choosing, but the day keeps adding up." | "Dinner" | "Same quarter-pound serving math." |
     "1 Beef 6.78 kg" | "2 Chicken 0.68 kg" (picked) | "3 Plant-based 0.11 kg" | "Same farming-and-land-use story as lunch." | "How we calculated this" | "Skip →"
     Bubble: "Same math as lunch. The planet keeps a running tab."  Counter 11.8, ≈ 30 miles.
  5c Card: "10:30 PM" | tag "Source (power plants)" | "You stop choosing, but the day keeps adding up." | "Bedtime" | "Winding down." |
     "1 3 hrs TV + console 0.28 kg ESTIMATE" (picked) | "2 1 hr on a laptop 0.02 kg ESTIMATE" | "Same grid, same fossil share. Small per night, but it repeats every night." | "How we calculated this"
     Bubble: "Your console naps. The power plant doesn't."  Counter 12.1, ≈ 30 miles. Puffs: 34.
  Animates: sky goes blue, then sunset orange, then night indigo with stars and a moon; Spencer types at a desk with a monitor and PC tower, then eats a chicken drumstick, then sits on the couch with a controller behind a TV; electricity puffs come out of the power plant's chimney on the far hill; unchosen options are greyed out and not clickable.

STEP 6 — results. Keys: → ×1 (after autoplay has finished). Indicator "6 / 12". Shot: step-06.png
  Card: "Your day: 12.1 kg of CO2, like driving 30 miles." |
   "30 miles driven in an average car" | "1.36 gallons of gasoline burned" |
   "Where your day's carbon came from" | [bar] | legend "Wake up 0.76 / Getting to campus 3.20 / Lunch 6.78 / Class and studying 0.38 / Dinner 0.68 / Bedtime 0.28" |
   "Your biggest lever. Your biggest source was Lunch at 6.8 kg. Switching to pea and bean bowl saves 6.7 kg, 55% of your day." |
   "For scale" | "For scale: the average American emits about 40 kg of CO2 per day." |
   "Territorial CO2 across all sectors (industry, buildings, transport), not just personal choices, and not adjusted for imported goods. Our day covers only part of a person's emissions, so compare the scale, not exact shares." |
   "Source: Our World in Data, United States CO2 country profile · EPA, Greenhouse Gas Emissions from a Typical Passenger Vehicle · EPA, GHG Equivalencies Calculator"
  Counter: 12.1, ≈ 30 miles. No bubble.
  Animates: Spencer walks to the right-hand shore (scaled down) and points up; the breakdown bar segments grow in from the left; sky set to post-day indigo.

STEP 7 — where it went (2 sub-steps). Keys: → ×1, then → ×1. Indicator "7 / 12 ●○" then "7 / 12 ●●". Shots: step-07-s1.png, step-07.png
  7.1 Card: "Where it went" | tag "Sinks" | "The increase in atmospheric CO2 from 1900 to 2019 was at least 10 times faster than at any time in the last 800,000 years (high confidence)." | "Source: IPCC AR6 WGI, Chapter 5"
  7.2 adds: "Your carbon doesn't vanish. Here is where it ends up." | "50% stays in the air (Atmosphere)" | "29% into the ocean" | "21% into plants and soil" | "Source: Friedlingstein et al."
      Stage labels replace the tags: "50% stays in the air", "29% into the ocean", "21% into plants and soil" (FOSSIL FUELS tag stays).
  Counter: 12.1, ≈ 30 miles.
  Animates: 7.1 an orange one-way arrow rises out of the fossil layer into the sky. 7.2 the puffs regroup: some sink into the ocean and turn blue, some settle among the trees and turn green, and the rest stay in the sky; share labels pop in.

STEP 8 — carbon bathtub (5 sub-steps: one caption per press). Keys: → ×1, then → ×4. Indicator "8 / 12" with 5 dots. Shots: step-08-s1..s4.png, step-08.png
  Card heading "The carbon bathtub" | tag "Flux vs. sink" | captions accumulate (current one highlighted, earlier ones dimmed):
   1 "The faucet is everything we emit, including your 12.1 kg today."
   2 "The drain is nature's sinks. The ocean (29%) and land (21%) together take about half."
   3 "The other half stays in the tub. The water level is the CO2 in the atmosphere, and it keeps rising."
   4 "Warming is clogging the drain: climate change has already cut the land sink by about 25% and the ocean sink by about 7%."
   5 "To slow the rise, turn down the faucet. That is exactly what your swaps do."
   "Source: Friedlingstein et al."
  Stage labels: "Emissions" (from 1), "Sinks" (from 2), "CO₂ in the air" (from 3).
  Counter: 12.1, ≈ 30 miles.
  Animates: a paper bathtub slides up; the faucet stream's width scales with 12.1 kg; (2) the drain stream appears at half width; (3) the water level rises; (4) a paper wad clogs the drain and the outflow narrows; (5) the faucet narrows (to the total minus the biggest lever). Sky puffs are dimmed.

STEP 9 — feedback loops (3 sub-steps). Keys: → ×1, then → ×2. Indicator "9 / 12" with 3 dots. Shots: step-09-s1.png, step-09-s2.png, step-09.png
  Card: "Feedback loops" | tag "Feedback loop" | items accumulate:
   1 "Warmer oceans hold less CO2, and warming and altered circulation reduce the ocean sink."
   2 "Warming and drought cut tropical plant productivity and speed up decay, shrinking the land sink."
   3 "Thawing Arctic permafrost and tundra fires release stored carbon. Permafrost holds almost twice the carbon now in the atmosphere, and the tundra has shifted to a net CO2 source when fires are counted."
   "Climate change reduces the land and ocean sinks by about 25% and 7.1% (2015-2024 average)."
   "Source: Friedlingstein et al. · NOAA Arctic Report Card 2024 · NOAA Arctic Report Card"
  Stage: circular three-part arrow around "Warming" with icons (ocean wave, wilting tree, permafrost flame).
  Counter: 12.1, ≈ 30 miles.
  Animates: the ring rotates slowly; each press lights up the next segment and pops in its icon.

STEP 10 — swap 1 (commute → bike). Keys: → ×1. Indicator "10 / 12". Shot: step-10.png
  Card: "Swap it" | "Change any choice and watch the day update." | "Your day now 8.9 kg CO₂" | "26% lower than your first day" |
   "7:00 AM Wake up: 10-minute hot shower 0.76 · 4-minute shower 0.30 · Quick cold rinse 0.00" |
   "8:30 AM Getting to campus: Drive alone 3.20 · Carpool (you + 1) 1.60 · Take the bus 0.53 · Bike or walk 0.00" (row highlighted) |
   "12:30 PM Lunch: Beef burger 6.78 · Chicken sandwich 0.68 · Pea and bean bowl 0.11" |
   "2:00 PM Class and studying: Space heater + gaming PC 2.48 · Desktop PC + monitor 0.38 · Laptop only 0.07" |
   "6:30 PM Dinner: Beef 6.78 · Chicken 0.68 · Plant-based 0.11" |
   "10:30 PM Bedtime: 3 hrs TV + console 0.28 · 1 hr on a laptop 0.02"
  Stage labels: Emissions, Sinks, CO₂ in the air.
  Counter: 8.9, ≈ 22 miles. Puffs: 25.
  Animates: on arrival the card shows 12.1 with Drive alone selected; after about 0.9 s it switches to Bike or walk, the counter counts down, commute puffs float away, the bathtub faucet narrows, and Spencer cheers.

STEP 11 — swap 2 (lunch → pea and bean bowl). Keys: → ×1. Indicator "11 / 12". Shot: step-11.png
  Card: same as step 10, except "Your day now 2.2 kg CO₂" | "82% lower than your first day", the Lunch row is highlighted, and Pea and bean bowl is selected (Bike or walk is still selected).
  Counter: 2.2, ≈ 6 miles. Puffs: 7.
  Animates: same as step 10, for lunch.

STEP 12 — closing. Keys: → ×1. Indicator "12 / 12". Shot: step-12.png
  Card: "Takeaways" |
   "1. In this day, how you get around and what protein you eat were the two biggest levers." |
   "2. Hot water and electricity choices were small by comparison, but they repeat every day." |
   "3. Nature absorbs only about half of what we emit. Cutting the faucet is what slows the rise." |
   "Small choices, traced all the way through the carbon cycle." | "Start the day over"
  Counter: 2.2, ≈ 6 miles. Next is disabled (last step).
  Animates: bathtub leaves; Spencer walks back to centre and waves.

Console errors during the whole walkthrough: none.

======================================================================
4. NUMBER CHECKS (as shown on screen)
======================================================================
Counter after step 2: 0.8   (expected about 0.76: PASS; counter shows one decimal)
Counter after step 3: 4.0   (expected about 3.96: PASS)
Counter after step 4: 10.7  (expected about 10.74: PASS)
Results: "Your day: 12.1 kg of CO2, like driving 30 miles." (PASS)
After both swaps: 2.2 kg, "82% lower than your first day" (PASS)
Fate split: 50% / 29% / 21% in the card and on the stage labels (PASS)
Benchmark: "For scale: the average American emits about 40 kg of CO2 per day." Caveat visible directly under it (PASS). Note: data.js kgPerDay is 39.7; the screen rounds it to 40.
Bus range: "0.5 to 2.1 kg depending on how full the bus is" shows under the bus choice (PASS). It is NOT shown on the results screen, which the data.js note on busKgPerPassengerMile asks for (see section 7).
Estimate markers: every "modeled" choice (all shower, study, and bedtime options) shows an "ESTIMATE" chip; sourced choices don't (PASS). Assumptions appear under "How we calculated this" (collapsed by default) and in the Sources panel.

======================================================================
5. RUBRIC CHECK (SPEC §0)
======================================================================
Storytelling: VISIBLE. Day from 7:00 AM to 10:30 PM; a clock on every scene card; the sky changes color by time (peach, yellow, blue, sunset, night); Spencer acts out each choice. Steps 1-5.
Analogy: VISIBLE. Carbon bathtub (step 8, 5 captions, labeled faucet/drain/level; also present in Swap it). Everyday comparisons: counter "≈ N miles driven in an average car" from step 2 on; results show miles and gallons.
Clear visuals: VISIBLE. The stage is the live carbon cycle diagram (labeled atmosphere, land, ocean, and fossil fuels), with puffs proportional to kg; breakdown bar (step 6); bathtub animation (step 8); feedback-loop ring (step 9).
Simplified but accurate: VISIBLE, with one weakness. "How we calculated this" on every scene; ESTIMATE markers; a Source line on every payoff card; full Sources panel. Plain-language tooltips exist on concept tags, reservoir tags, and "CO2e", but nothing signals that the tags are hoverable except the cursor and hover state, so a presenter has to point at them.
Engagement: VISIBLE. You make choices with instant feedback (Spencer acts, puffs, counter), Swap it, and light humor in the copy.quips speech bubbles (desktop and projector only; hidden on phones).
Class concept named: VISIBLE. Concept tags on every scene (Source, Fossil flux, Land use and lost sinks, Source (power plants)) and on Where it went (Sinks), Bathtub (Flux vs. sink), and Feedback loops (Feedback loop).
About this project panel: VISIBLE from the footer link on every step. Concept, audience, goals, five techniques, team names.

======================================================================
6. ACCEPTANCE (SPEC §9)
======================================================================
1. Plays start to finish in about 2.5 min, no console errors: PASS. No errors in demo or phone runs. Autoplay is about 6 s; the auto demo (?demo=1) takes about 70 s; normal play depends on the reader, about 2-3 min.
2. ?demo=1&manual=1 drivable entirely by keyboard: PASS. → / Space advance (sub-steps included), ← goes back, R restarts. Verified in the automated test.
3. Changing any earlier pick updates total, diagram, and bathtub: PASS. In Swap it, the counter, puffs, bathtub faucet, and % line all update live. Going Back to a choice scene in normal mode and re-picking should also update the counter and puffs (same code path as Swap it), but this run did not test it.
4. Every number traces to data.js; modeled items show an estimate marker and assumptions: PASS with notes. Displayed values are data.js values or arithmetic on them (miles, gallons, %, lever). Notes: benchmark 39.7 is shown as "about 40"; the puff count uses a visual scale of 0.35 kg per puff that is not shown as a number.
5. Every rubric technique visible without hunting: PASS with a note. The glossary tooltips are present but not visually signposted (see section 5).
6. Readable from the back at 1920 (body ≥ 20 px, counter large): PARTIAL. Main text passes (body 20.9 px, scene lede 23 px, choices 22 px, headline 45 px, counter 113 px). Secondary text is under 20 px: source lines 17.8 px, caveat 18.8 px, legend 19.2 px, footer, indicator, and equivalency line 19.9 px, ESTIMATE chip about 15 px, Swap it option values about 15 px.
7. Works at 390 px and 1920 px and respects reduced motion: PARTIAL. 1920 works. Reduced motion works (fades, no drifting; verified). At 390 there's no page overflow, but see section 8: the Start button is below the fold, the stage labels are tiny, and long URLs overflow the Sources panel.

======================================================================
7. DEVIATIONS FROM SPEC.md
======================================================================
Not built
 - Dark mode and the share card (SPEC stretch items).
 - Bus range on the results screen (data.js factor note asks for it; it's only shown on the commute scene).

Built differently
 - Carbon cycle diagram: drawn as an illustrated cut-paper landscape (sky, hills and trees, ocean strip, underground fossil band) instead of four labeled boxes. Reservoirs are labeled with paper tags.
 - Fossil one-way arrow and fastFlux callout: the arrow appears only in Where it went (step 7). The fastFlux text sits in the card, not attached to the fossil box. The arrow is not shown during the commute.
 - Electricity puffs come from a power plant drawn on the far hill, not from the activity icon.
 - Feedback loop: three items revealed one per press around a slowly rotating ring, not a continuously looping explainer.
 - Bathtub: the clog narrows the drain by a fixed visual 20%, and step 5 narrows the faucet to the total minus the biggest lever. These are visual choices, not data.js numbers.
 - Biggest lever: defined as the highest-kg scene, switched to its lowest-kg option (SPEC doesn't define it).
 - Counter shows one decimal (0.8, not 0.76); per-choice values show two decimals.
 - Normal (non-demo) flow has 11 steps: the two demo swap steps become one interactive Swap it step.
 - Back moves between screens but never undoes picks (design decision). In demo mode each step replays demoScript, so the numbers always match.
 - Space and → advance in normal mode too, not only demo mode; number keys 1-4 pick choices.
 - GSAP is bundled locally (vendor/gsap.min.js 3.12.5), not loaded from a CDN, so the site works offline.
 - File structure: adds js/stage.js, js/spencer.js, js/app.js, fonts/, vendor/, tests/, package.json (dev-only playwright-core).

Added beyond the spec
 - Spencer, a jointed paper-puppet student who acts out every choice, waves on the title screen, and points and cheers in later steps. "Meet Spencer. Today, you're him." (you play as Spencer).
 - Team byline on the first screen.
 - Speech bubbles carrying copy.quips and copy.hero.quip.
 - Sky by time of day (a SPEC stretch item, promoted to core).
 - Puffs stay stuck in the sky for the whole day, then split 50/29/21 on screen.
 - Gallons equivalency on the results screen alongside miles (both are in data.js; SPEC's results list mentions equivalencies).
 - Repetition: results show "For scale" as a heading followed by "For scale: the average American…", and "Your biggest lever." followed by "Your biggest source was…" (heading plus template overlap).
 - Project files: PRODUCT.md, docs/superpowers/specs/2026-11-19-carbon-day-design.md, source/ (verbatim copy of the team's spec folder), .impeccable/ (design tooling), CONTENT_REPORT.md, screenshots/.

======================================================================
8. NORMAL MODE AT 390x844 (no query string)
======================================================================
Path tested: Start → 10-minute shower → bus → beef → autoplay (Skip) → results → fate ×2 → bathtub ×5 → feedbacks ×3 → Swap it (bike) → closing → Sources panel. Screenshots: screenshots/mobile-*.png
Works
 - No horizontal page scroll on any step; card content fits the width on every step.
 - Next is disabled until a choice is made in choice scenes; tapping choices, Next, Back, Skip, swap buttons, and the panel's Close all work.
 - Numbers correct for this path: results 9.4 kg (0.76+0.53+6.78+0.38+0.68+0.28 = 9.41); Swap bus → bike shows "8.9 kg CO₂, 6% lower than your first day".
 - No console errors.
Problems
 - Title screen: the "Start your day" button is below the visible area (button bottom at 845 px, card ends at 770 px), so a visitor must scroll inside the card to find it. The Back/Next bar is hidden on the title screen, so there's no other way forward.
 - Stage labels are too small to read: reservoir tags (ATMOSPHERE, LAND, OCEAN, FOSSIL FUELS) render about 10 px tall. Fate labels and bathtub labels are similarly shrunk.
 - Sources panel: long source URLs overflow sideways (one reaches 952 px on a 390 px screen), so the panel scrolls horizontally.
 - Smallest card text: ESTIMATE chip 11.5 px, "kg" units and swap values about 12 px. Legible, but small.
 - Speech bubbles (quips) are hidden on phones, so the humor only shows on larger screens.
 - The stage takes the top 44% of the screen; the card scrolls on every step (expected, but much of each step's text is below the fold).
