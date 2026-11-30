# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

Static vanilla HTML, CSS and JS, no build step (fixed by SPEC.md section 2). SVG for the diagram, character and bathtub. GSAP optional via pinned CDN.

## Users

College students in a geology class discussion section, watching on a classroom projector while a group of three presents it live, and possibly clicking through it themselves later. Secondary audience: the instructor/TA grading against a science-communication rubric.

## Product Purpose

"A Day in Your Carbon Life": an interactive, click-through story that answers "Where does the carbon in a typical day go, and how does it change the climate?" It teaches the carbon cycle (fluxes, sinks, feedbacks): human emissions are a flux faster than natural sinks can absorb. Success = classmates understand the concept in ~2.5 minutes of play, and the team can present it in under 5 minutes with every rubric technique easy to point at.

## Positioning

The day is lived by one recurring character, Spencer, a college student, who performs every choice on screen. The visitor's choices move real, cited carbon numbers through a carbon cycle and a bathtub analogy.

## Operating Context

Presented live on a 1920x1080 projector in a lit classroom; driven by a presenter with arrow keys in demo mode (`?demo=1`, `?demo=1&manual=1`); screen-recorded as a backup clip. Also must work at 390 px on a phone.

## Capabilities and Constraints

- Stepped, click-through flow (each click advances to the next scene), not a long scroll. Arrow keys mirror clicks in demo mode.
- Scenes 1-3 interactive choices, 4-6 autoplay, then results, where it went (50/29/21), bathtub, feedback loops, swap, takeaways, sources/About.
- Every number and every line of on-screen copy comes from `js/data.js`; nothing invented. Missing content becomes a marked TODO.
- Modeled values carry an estimate marker and their calculation.
- Body text ≥ 20 px at 1920; keyboard accessible; respects prefers-reduced-motion; tooltips on hover, focus and tap.

## Brand Commitments

- A recurring character named Spencer (he/him), a college student, with the same face and look throughout. He waves at the viewer on the title screen and does the moving/traversing in every scene. (User's words.)
- Very colorful and vibrant. (User's words.)
- Must not feel "AI vibe coded." (User's words.)

## Evidence on Hand

- Source material: `/Users/hanschundekad/Downloads/carbon-day/` — SPEC.md, js/data.js (all copy, numbers, sources), SOURCES.md, PRESENTATION.md.
- Team credits are a TODO in data.js; do not invent names.

## Product Principles

1. Every number traces to a cited source; honesty over drama.
2. One character, one day: storytelling carries the science.
3. Readable from the back of the room.
4. Every rubric technique is visible without hunting.

## Accessibility & Inclusion

Keyboard operable, reduced-motion fallback (fades instead of particles), WCAG AA contrast on projected text.
