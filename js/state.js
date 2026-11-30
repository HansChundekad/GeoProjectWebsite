/* Pure logic: picks, totals, templates, demo replay. No DOM.
   Loaded as a classic script (window.Carbon.state) and by node tests (module.exports). */
(function (root) {
  "use strict";
  const D = root.CARBON_DATA;
  const KG_PER_PUFF = 0.35;
  const SUBSTEPS = { autoplay: D.scenes.filter((s) => s.mode === "auto").length, fate: 2, analogy: D.analogy.steps.length, feedbacks: D.feedbacks.length };

  const scene = (id) => D.scenes.find((s) => s.id === id);
  const choice = (sceneId, choiceId) => scene(sceneId).choices.find((c) => c.id === choiceId);
  const kgOf = (sceneId, choiceId) => choice(sceneId, choiceId).kg;

  const total = (picks) =>
    Object.entries(picks).reduce((sum, [s, c]) => sum + kgOf(s, c), 0);

  const fmtKg = (kg) => (Math.round(kg * 10) / 10).toFixed(1);
  const miles = (kg) => String(Math.round(kg * D.equivalencies.miles.perKg));
  const gallons = (kg) => (Math.round(kg * D.equivalencies.gallons.perKg * 100) / 100).toFixed(2);
  const pctLower = (before, after) => (before > 0 ? Math.round((1 - after / before) * 100) : 0);

  const fill = (tpl, vars) =>
    tpl.replace(/\{(\w+)\}/g, (m, k) => (k in vars ? String(vars[k]) : m));

  const lowerFirst = (s) => s.charAt(0).toLowerCase() + s.slice(1);

  function lever(picks) {
    let best = null;
    for (const [s, c] of Object.entries(picks)) {
      const kg = kgOf(s, c);
      if (!best || kg > best.kg) best = { sceneId: s, choiceId: c, kg };
    }
    if (!best) return null;
    const low = scene(best.sceneId).choices.reduce((a, b) => (b.kg < a.kg ? b : a));
    const saved = best.kg - low.kg;
    const t = total(picks);
    return { ...best, optionId: low.id, optionLabel: low.label, saved, pct: t > 0 ? Math.round((saved / t) * 100) : 0 };
  }

  const headline = (picks) => {
    const t = total(picks);
    return fill(D.copy.results.headline, { kg: fmtKg(t), miles: miles(t) });
  };

  const leverLine = (picks) => {
    const lv = lever(picks);
    if (!lv) return "";
    return fill(D.copy.results.lever, {
      scene: scene(lv.sceneId).title, kg: fmtKg(lv.kg),
      option: lowerFirst(lv.optionLabel), saved: fmtKg(lv.saved), pct: lv.pct
    });
  };

  const puffCount = (kg) => (kg <= 0 ? 0 : Math.max(1, Math.round(kg / KG_PER_PUFF)));

  function fateSplit(n) {
    const shares = { atmosphere: D.fate.atmosphere.share, ocean: D.fate.ocean.share, land: D.fate.land.share };
    const out = {}; let used = 0;
    const rema = Object.entries(shares).map(([k, s]) => {
      const exact = n * s; out[k] = Math.floor(exact); used += out[k];
      return [k, exact - out[k]];
    }).sort((a, b) => b[1] - a[1]);
    for (let i = 0; used < n; i++, used++) out[rema[i % rema.length][0]]++;
    return out;
  }

  const autoScenes = () => D.scenes.filter((s) => s.mode === "auto");

  /* Picks after replaying demoScript[0..n]. Deterministic: same n, same picks. */
  function demoStateAt(n) {
    const picks = {};
    D.demoScript.slice(0, n + 1).forEach((st) => {
      if (st.step === "pick") picks[st.scene] = st.choice;
      if (st.step === "swap") (st.swaps || []).forEach((w) => { picks[w.scene] = w.choice; });
      if (st.step === "autoplay") autoScenes().forEach((s) => { if (!picks[s.id]) picks[s.id] = s.default; });
    });
    return { picks, step: D.demoScript[n] };
  }

  /* Top-level steps. Demo = demoScript verbatim; normal = the same steps with the scripted picks stripped. */
  function flowSteps(isDemo) {
    if (isDemo) return D.demoScript.slice();
    const out = [];
    D.demoScript.forEach((st) => {
      out.push(st.step === "pick" ? { step: "pick", scene: st.scene } : st.step === "swap" ? { step: "swap" } : st);
    });
    return out;
  }

  const subCount = (stepType) => SUBSTEPS[stepType] || 1;

  const api = {
    KG_PER_PUFF, scene, choice, kgOf, total, fmtKg, miles, gallons, pctLower, fill,
    lever, headline, leverLine, puffCount, fateSplit, demoStateAt, flowSteps, subCount, autoScenes
  };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  root.Carbon = root.Carbon || {};
  root.Carbon.state = api;
})(typeof window !== "undefined" ? window : globalThis);
