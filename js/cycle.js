/* CO2 puffs: each choice releases paper puffs in proportion to kg. They drift up and stay in the sky.
   In "split" mode, 29% sink into the ocean and 21% into the land; 50% stay up (fate shares from data.js). */
(function () {
  "use strict";
  const D = window.CARBON_DATA;
  const St = window.Carbon.state;
  const Stg = window.Carbon.stage;
  const { el, blob, rng, RM } = Stg;

  const ORDER = D.scenes.map((s) => s.id);

  function slots(n, seed, box, avoid) {
    const r = rng(seed), out = [];
    let guard = 0;
    while (out.length < n && guard++ < 5000) {
      const x = box.x0 + r() * (box.x1 - box.x0), y = box.y0 + r() * (box.y1 - box.y0);
      if (avoid && avoid(x, y)) continue;
      if (out.every((p) => Math.hypot(p.x - x, p.y - y) > box.gap)) out.push({ x, y });
    }
    while (out.length < n) out.push({ x: box.x0 + r() * (box.x1 - box.x0), y: box.y0 + r() * (box.y1 - box.y0) });
    return out;
  }

  const SKY = slots(80, 7, { x0: 800, x1: 1720, y0: 120, y1: 560, gap: 52 }, (x, y) => (x > 1420 && y < 300) || (x > 1030 && x < 1260 && y > 380));
  const SKY_SPLIT = slots(60, 8, { x0: 800, x1: 1720, y0: 110, y1: 420, gap: 50 }, (x, y) => x > 1420 && y < 300);
  const OCEAN = slots(40, 9, { x0: 1410, x1: 1630, y0: 800, y1: 900, gap: 30 });
  const LAND = slots(40, 10, { x0: 730, x1: 1010, y0: 700, y1: 860, gap: 34 });

  const TINT = { sky: "#8f8ba0", atmosphere: "#8f8ba0", ocean: "#7db3ff", land: "#86d99c" };

  const Cycle = {
    byScene: {},
    mode: "sky",
    init() {
      this.layer = Stg.layers.puffs;
      this.labels = Stg.layers.labels;
      ORDER.forEach((id) => { this.byScene[id] = []; });
    },

    makePuff(i) {
      const g = el("g", { class: "puff" }, this.layer);
      const s = 0.85 + ((i * 37) % 10) / 30;
      const fill = el("g", { fill: TINT.sky }, g);
      el("path", { d: blob(0, 0, 26 * s, 20 * s, 500 + i, 2) }, fill);
      el("path", { d: blob(-16 * s, -10 * s, 15 * s, 13 * s, 600 + i, 1.5) }, fill);
      el("path", { d: blob(14 * s, -12 * s, 17 * s, 15 * s, 700 + i, 1.5) }, fill);
      if (i % 3 === 0) {
        const t = el("text", { x: 0, y: 6, "text-anchor": "middle", class: "puff__txt", fill: "#fffdf6", "font-size": 16, "font-weight": 800, "font-family": "Figtree, sans-serif" }, g);
        t.textContent = "CO₂";
      }
      g._fill = fill;
      return g;
    },

    all() { return ORDER.flatMap((id) => this.byScene[id]); },

    /* Make puffs match picks. sources(sceneId, choiceId) -> {x,y} where new puffs start. */
    sync(picks, sources) {
      let serial = this.all().length;
      ORDER.forEach((id) => {
        const list = this.byScene[id];
        const want = picks[id] ? St.puffCount(St.kgOf(id, picks[id])) : 0;
        while (list.length > want) this.removePuff(list.pop());
        if (list.length < want) {
          const src = picks[id] ? sources(id, picks[id]) : { x: 1130, y: 500 };
          while (list.length < want) {
            const p = this.makePuff(serial++ + id.length * 11);
            p._src = src;
            p._new = true;
            list.push(p);
          }
        }
      });
      this.layout();
    },

    removePuff(p) {
      gsap.killTweensOf(p);
      if (RM) { p.remove(); return; }
      gsap.to(p, { opacity: 0, y: "-=60", duration: 0.6, ease: "power2.in", onComplete: () => p.remove() });
    },

    clear() { ORDER.forEach((id) => { this.byScene[id].forEach((p) => p.remove()); this.byScene[id] = []; }); },

    targets() {
      const list = this.all();
      if (this.mode !== "split") return list.map((p, i) => ({ p, at: SKY[i % SKY.length], kind: "sky" }));
      const split = St.fateSplit(list.length);
      /* interleave evenly so every scene contributes to every reservoir */
      const n = list.length, got = { atmosphere: 0, ocean: 0, land: 0 }, kinds = [];
      for (let i = 0; i < n; i++) {
        let best = null, lag = -Infinity;
        for (const k of ["atmosphere", "ocean", "land"]) {
          if (got[k] >= split[k]) continue;
          const d = (split[k] * (i + 1)) / n - got[k];
          if (d > lag) { lag = d; best = k; }
        }
        got[best]++;
        kinds.push(best);
      }
      const c = { atmosphere: 0, ocean: 0, land: 0 };
      return list.map((p, i) => {
        const k = kinds[i];
        const pool = k === "atmosphere" ? SKY_SPLIT : k === "ocean" ? OCEAN : LAND;
        return { p, at: pool[c[k]++ % pool.length], kind: k };
      });
    },

    layout() {
      this.targets().forEach(({ p, at, kind }, i) => {
        const scale = kind === "ocean" || kind === "land" ? 0.72 : 1;
        if (p._new) {
          p._new = false;
          const s = p._src;
          if (RM) { gsap.set(p, { x: at.x, y: at.y, scale, opacity: 0 }); gsap.to(p, { opacity: 1, duration: 0.4 }); }
          else {
            gsap.set(p, { x: s.x, y: s.y, scale: 0.2, opacity: 0 });
            const tl = gsap.timeline({ delay: i * 0.035 % 0.9 });
            tl.to(p, { opacity: 1, scale: 0.7, duration: 0.25, ease: "power2.out" })
              .to(p, { x: at.x, duration: 1.5, ease: "sine.inOut" }, 0)
              .to(p, { y: at.y, scale, duration: 1.5, ease: "power2.out" }, 0)
              .to(p, { rotation: (i % 2 ? 8 : -8), duration: 1.5, ease: "sine.inOut" }, 0);
          }
        } else {
          gsap.to(p, { x: at.x, y: at.y, scale, opacity: 1, duration: RM ? 0 : 1.3, ease: "power3.inOut", delay: RM ? 0 : (i % 12) * 0.03 });
        }
        gsap.to(p._fill, { attr: { fill: TINT[kind] }, duration: RM ? 0 : 1.2 });
      });
    },

    setMode(mode) {
      if (this.mode === mode) return;
      this.mode = mode;
      this.layout();
    },

    showFateLabels(on) {
      if (on === this.labelsOn) return;
      this.labelsOn = on;
      this.labels.innerHTML = "";
      if (!on) return;
      const U = D.copy.ui.fateLabels;
      const pct = (k) => Math.round(D.fate[k].share * 100) + "%";
      [["atmosphere", 1010, 66], ["ocean", 1400, 950], ["land", 735, 852]].forEach(([k, x, y]) => {
        const g = el("g", { transform: `translate(${x} ${y})`, filter: "url(#lift)" }, this.labels);
        const label = `${pct(k)} ${U[k]}`;
        const w = 30 + label.length * 15.5;
        el("rect", { x: 0, y: 0, width: w, height: 52, rx: 4, fill: k === "ocean" ? "#cfe3ff" : k === "land" ? "#cdf2d6" : "#fffdf6", stroke: "#1d1a2f", "stroke-width": 3 }, g);
        const t = el("text", { x: w / 2, y: 35, "text-anchor": "middle", "font-family": "Figtree, sans-serif", "font-weight": 800, "font-size": 25, fill: "#1d1a2f" }, g);
        t.textContent = label;
        if (!RM) gsap.fromTo(g, { opacity: 0, y: "+=20" }, { opacity: 1, y: "-=20", duration: 0.5, delay: 1, ease: "back.out(1.6)" });
      });
    },

    dim(on) { gsap.to(this.layer, { opacity: on ? 0.18 : 1, duration: RM ? 0 : 0.5 }); }
  };
  window.Carbon.cycle = Cycle;
})();
