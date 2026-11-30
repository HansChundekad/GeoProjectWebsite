// Run: node --test tests/
const test = require("node:test");
const assert = require("node:assert/strict");
const path = require("node:path");

global.window = global;
require(path.join(__dirname, "..", "js", "data.js"));
const S = require(path.join(__dirname, "..", "js", "state.js"));
const D = global.CARBON_DATA;

const demoN = (type) => D.demoScript.findIndex((s) => s.step === type);
const lastIndex = D.demoScript.length - 1;

test("demo day before swaps totals 12.08 kg (about 30 miles)", () => {
  const st = S.demoStateAt(demoN("results"));
  assert.equal(Number(S.total(st.picks).toFixed(2)), 12.08);
  assert.equal(S.fmtKg(S.total(st.picks)), "12.1");
  assert.equal(S.miles(S.total(st.picks)), "30");
});

test("after both swaps the day totals 2.21 kg, 82% lower", () => {
  const before = S.total(S.demoStateAt(demoN("results")).picks);
  const after = S.total(S.demoStateAt(lastIndex).picks);
  assert.equal(Number(after.toFixed(2)), 2.21);
  assert.equal(S.fmtKg(after), "2.2");
  assert.equal(S.pctLower(before, after), 82);
});

test("demo state is deterministic: stepping back and forth lands on the same picks", () => {
  const a = S.demoStateAt(9);
  S.demoStateAt(10);
  const b = S.demoStateAt(9);
  assert.deepEqual(a.picks, b.picks);
  assert.equal(a.picks.commute, "bike");
  assert.equal(a.picks.lunch, "plant");
  assert.equal(S.demoStateAt(8).picks.lunch, "beef");
});

test("hero shows nothing picked; autoplay adds the three defaults", () => {
  assert.deepEqual(S.demoStateAt(0).picks, {});
  const auto = S.demoStateAt(demoN("autoplay")).picks;
  assert.equal(auto.study, "desktop");
  assert.equal(auto.dinner, "chicken");
  assert.equal(auto.night, "tvgame");
});

test("biggest lever on the demo day is lunch: beef to the pea and bean bowl", () => {
  const picks = S.demoStateAt(demoN("results")).picks;
  const lv = S.lever(picks);
  assert.equal(lv.sceneId, "lunch");
  assert.equal(lv.optionId, "plant");
  assert.equal(S.fmtKg(lv.kg), "6.8");
  assert.equal(S.fmtKg(lv.saved), "6.7");
  assert.equal(lv.pct, 55);
});

test("templates fill from data.js copy", () => {
  const picks = S.demoStateAt(demoN("results")).picks;
  assert.equal(S.headline(picks), "Your day added up to 12.1 kg of CO2, like driving 30 miles.");
  assert.equal(
    S.leverLine(picks),
    "Your biggest source was Lunch at 6.8 kg. Switching to pea and bean bowl saves 6.7 kg, 55% of your day."
  );
  assert.equal(S.fill("{a} and {b}", { a: 1 }), "1 and {b}");
});

test("puff counts: proportional, at least one for any non-zero kg, none for zero", () => {
  assert.equal(S.puffCount(0), 0);
  assert.equal(S.puffCount(0.02), 1);
  assert.ok(S.puffCount(6.78) > S.puffCount(3.2));
  const dayPuffs = Object.entries(S.demoStateAt(demoN("results")).picks)
    .reduce((n, [s, c]) => n + S.puffCount(S.kgOf(s, c)), 0);
  assert.ok(dayPuffs >= 25 && dayPuffs <= 40, `day puffs ${dayPuffs}`);
});

test("fate split allocates whole puffs 50/29/21 and never loses one", () => {
  for (const n of [0, 1, 7, 35, 100]) {
    const s = S.fateSplit(n);
    assert.equal(s.atmosphere + s.ocean + s.land, n);
  }
  assert.deepEqual(S.fateSplit(100), { atmosphere: 50, ocean: 29, land: 21 });
});

test("there is exactly one swap step", () => {
  const steps = S.flowSteps(false).map((s) => s.step);
  assert.equal(steps.filter((s) => s === "swap").length, 1);
  assert.equal(S.flowSteps(true).length, D.demoScript.length);
});

test("sub-step counts: fate 2, analogy 5, feedbacks 3, others 1", () => {
  assert.equal(S.subCount("fate"), 2);
  assert.equal(S.subCount("analogy"), D.analogy.steps.length);
  assert.equal(S.subCount("feedbacks"), D.feedbacks.length);
  assert.equal(S.subCount("results"), 1);
});
