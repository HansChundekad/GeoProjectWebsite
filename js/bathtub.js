/* The carbon bathtub analogy. Faucet = emissions (width from the day's total), drain = sinks (half the inflow),
   water level = CO2 in the atmosphere. Steps follow data.js analogy.steps. */
(function () {
  "use strict";
  const D = window.CARBON_DATA;
  const Stg = window.Carbon.stage;
  const { el, torn, blob, RM } = Stg;

  const TOP = 590, BOT = 818;
  const width = (kg) => Math.min(96, 8 + kg * 5.5);
  const levelY = (f) => BOT - f * (BOT - TOP);

  const Bath = {
    level: 0.12,
    build() {
      const L = Stg.layers.overlayBack;
      const g = el("g", { class: "bath", opacity: 0, visibility: "hidden" }, L);
      this.g = g;
      const defs = Stg.svg.querySelector("defs");
      const cp = el("clipPath", { id: "tubIn" }, defs);
      el("path", { d: "M884 588 H1416 V760 Q1416 818 1356 818 H944 Q884 818 884 760 Z" }, cp);

      /* faucet pipe and spout */
      const pipe = el("g", { filter: "url(#paper)" }, g);
      el("path", { d: torn([[884, 240], [916, 240], [916, 380], [980, 380], [980, 418], [884, 418]], { amp: 1.4, seed: 801, step: 14 }), fill: "#a29fb1" }, pipe);
      el("path", { d: blob(900, 250, 34, 16, 802, 2), fill: "#ff5d73" }, pipe);

      /* streams (drawn behind the tub front) */
      this.inStream = el("rect", { x: 940, y: 418, width: 40, height: 300, fill: "#7cc0ff", rx: 6 }, g);
      this.outStream = el("rect", { x: 1460, y: 792, width: 20, height: 110, fill: "#7cc0ff", rx: 6 }, g);

      /* water + tub */
      el("path", { d: "M884 588 H1416 V760 Q1416 818 1356 818 H944 Q884 818 884 760 Z", fill: "#e4edf7" }, g);
      const wg = el("g", { "clip-path": "url(#tubIn)" }, g);
      this.water = el("rect", { x: 870, y: levelY(this.level), width: 560, height: 400, fill: "#5aa7ff" }, wg);
      this.surface = el("path", { d: "", fill: "none", stroke: "#cfe7ff", "stroke-width": 6, "stroke-linecap": "round" }, wg);
      const tub = el("g", { filter: "url(#paper)" }, g);
      el("path", {
        "fill-rule": "evenodd", fill: "#fffdf6",
        d: torn([[850, 560], [1450, 560], [1450, 770], [1390, 850], [910, 850], [850, 770]], { amp: 2, seed: 803, step: 16 }) +
          " M884 588 H1416 V760 Q1416 818 1356 818 H944 Q884 818 884 760 Z"
      }, tub);
      el("path", { d: torn([[836, 548], [1464, 548], [1464, 572], [836, 572]], { amp: 1.4, seed: 804, step: 16 }), fill: "#ff5d73" }, tub);
      el("path", { d: torn([[912, 846], [940, 846], [930, 890], [900, 890]], { amp: 1, seed: 805, step: 10 }), fill: "#d8a62b" }, tub);
      el("path", { d: torn([[1360, 846], [1388, 846], [1400, 890], [1370, 890]], { amp: 1, seed: 806, step: 10 }), fill: "#d8a62b" }, tub);
      /* drain spout on the right */
      el("path", { d: torn([[1440, 770], [1500, 770], [1500, 800], [1440, 800]], { amp: 1, seed: 807, step: 10 }), fill: "#a29fb1" }, tub);
      this.clog = el("path", { d: blob(1482, 786, 26, 22, 808, 5), fill: "#cfcbd9", stroke: "#1d1a2f", "stroke-width": 3, opacity: 0 }, g);

      /* labels */
      const U = D.copy.ui.bathLabels;
      this.lab = {};
      [["faucet", 1000, 300], ["drain", 1520, 720], ["level", 1040, 700]].forEach(([k, x, y]) => {
        const lg = el("g", { transform: `translate(${x} ${y})`, opacity: 0, filter: "url(#lift)" }, g);
        const w = 28 + U[k].length * 15;
        el("rect", { x: 0, y: 0, width: w, height: 46, rx: 4, fill: "#ffd23f", stroke: "#1d1a2f", "stroke-width": 3 }, lg);
        const t = el("text", { x: w / 2, y: 31, "text-anchor": "middle", "font-family": "Figtree, sans-serif", "font-weight": 800, "font-size": 23, fill: "#1d1a2f" }, lg);
        t.textContent = U[k];
        this.lab[k] = lg;
      });
      this.setLevel(this.level, true);
    },

    show(on) { gsap.to(this.g, { autoAlpha: on ? 1 : 0, duration: RM ? 0 : 0.5 }); if (on && !RM) gsap.fromTo(this.g, { y: 60 }, { y: 0, duration: 0.7, ease: "back.out(1.3)" }); },

    setLevel(f, instant) {
      this.level = f;
      const y = levelY(f);
      const d = instant || RM ? 0 : 2.2;
      gsap.to(this.water, { attr: { y }, duration: d, ease: "power1.inOut" });
      gsap.to(this.inStream, { attr: { height: Math.max(0, y - 418) }, duration: d, ease: "power1.inOut" });
      this.surface.setAttribute("d", `M900 ${y + 8} q30 -10 60 0 t60 0 t60 0 t60 0 t60 0 t60 0 t60 0 t60 0`);
      gsap.to(this.surface, { y: 0, duration: d });
    },

    setFlow(inKg, outKg) {
      const wi = width(inKg), wo = outKg != null ? width(outKg) * 0.5 : wi * 0.5;
      gsap.to(this.inStream, { attr: { width: wi, x: 960 - wi / 2 }, duration: RM ? 0 : 0.8, ease: "power2.out" });
      gsap.to(this.outStream, { attr: { width: wo, x: 1490 - wo / 2 }, duration: RM ? 0 : 0.8, ease: "power2.out" });
    },

    label(k, on) { gsap.to(this.lab[k], { opacity: on ? 1 : 0, duration: RM ? 0 : 0.4 }); },

    /* i = analogy step index (0-4). total = today's kg; lowered = kg after the biggest lever. */
    setStep(i, total, lowered) {
      this.label("faucet", i >= 0);
      this.label("drain", i >= 1);
      this.label("level", i >= 2);
      gsap.to(this.outStream, { autoAlpha: i >= 1 ? 1 : 0, duration: RM ? 0 : 0.4 });
      gsap.to(this.clog, { opacity: i >= 3 ? 1 : 0, duration: RM ? 0 : 0.4 });
      const inKg = i >= 4 ? lowered : total;
      const outKg = i >= 3 ? total * 0.8 : total;
      this.setFlow(inKg, outKg);
      this.setLevel([0.18, 0.22, 0.5, 0.68, 0.72][i] || 0.18);
    },

    /* Swap step: tub at rest, faucet tracks the live total. */
    setSwap(total) {
      ["faucet", "drain", "level"].forEach((k) => this.label(k, true));
      gsap.to(this.outStream, { autoAlpha: 1, duration: 0 });
      gsap.to(this.clog, { opacity: 0, duration: 0 });
      this.setFlow(total, total);
      this.setLevel(0.55);
    }
  };
  window.Carbon.bathtub = Bath;
})();
