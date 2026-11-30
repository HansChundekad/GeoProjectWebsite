/* The paper stage: one persistent SVG diorama that is also the carbon cycle diagram.
   Reservoirs: sky = atmosphere, hills + trees = land, blue strip = ocean, brown band = fossil fuels. */
(function () {
  "use strict";
  const NS = "http://www.w3.org/2000/svg";
  const D = window.CARBON_DATA;
  const RM = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* Spencer stands here (stage coordinates, feet on the hill). */
  const ANCHOR = { x: 1130, y: 880 };

  function rng(seed) {
    let a = seed >>> 0;
    return function () {
      a = (a + 0x6d2b79f5) >>> 0;
      let t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  /* Hand-cut edge: subdivide each polygon edge and nudge points off the line. */
  function torn(points, opts) {
    const o = Object.assign({ step: 16, amp: 5, seed: 1 }, opts);
    const r = rng(o.seed);
    const out = [];
    for (let i = 0; i < points.length; i++) {
      const [x0, y0] = points[i];
      const [x1, y1] = points[(i + 1) % points.length];
      const len = Math.hypot(x1 - x0, y1 - y0);
      const n = Math.max(1, Math.round(len / o.step));
      const nx = -(y1 - y0) / (len || 1), ny = (x1 - x0) / (len || 1);
      for (let k = 0; k < n; k++) {
        const t = k / n;
        const j = k === 0 ? 0 : (r() - 0.5) * 2 * o.amp;
        out.push([x0 + (x1 - x0) * t + nx * j, y0 + (y1 - y0) * t + ny * j]);
      }
    }
    return "M" + out.map((p) => p[0].toFixed(1) + " " + p[1].toFixed(1)).join("L") + "Z";
  }

  /* Points along y = f(x), closed down to `bottom`. */
  function landPts(f, x0, x1, bottom, step) {
    const pts = [];
    for (let x = x0; x <= x1; x += step || 40) pts.push([x, f(x)]);
    pts.push([x1, f(x1)], [x1, bottom], [x0, bottom]);
    return pts;
  }

  const blob = (cx, cy, rx, ry, seed, amp) => {
    const pts = [];
    for (let i = 0; i < 18; i++) {
      const a = (i / 18) * Math.PI * 2;
      pts.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return torn(pts, { step: 12, amp: amp || 3, seed });
  };

  function el(name, attrs, parent) {
    const n = document.createElementNS(NS, name);
    for (const k in attrs || {}) n.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(n);
    return n;
  }
  function html(parent, markup) {
    parent.insertAdjacentHTML("beforeend", markup);
    return parent.lastElementChild;
  }

  /* Sky per time of day: flat paper colours, never gradients. */
  const SKY = {
    "7:00 AM": { sky: "#ffb38a", band: "#ffcca4", sun: [1560, 330], sunFill: "#ffd23f", cloud: "#fff7ec" },
    "8:30 AM": { sky: "#ffcf6e", band: "#ffe19c", sun: [1610, 230], sunFill: "#fff1a8", cloud: "#fffaf0" },
    "12:30 PM": { sky: "#62bdf9", band: "#9ed8ff", sun: [1300, 150], sunFill: "#ffd23f", cloud: "#ffffff" },
    "2:00 PM": { sky: "#57b0ef", band: "#93cff8", sun: [1180, 190], sunFill: "#ffd23f", cloud: "#ffffff" },
    "6:30 PM": { sky: "#ff7759", band: "#ff9db3", sun: [880, 560], sunFill: "#ffbf3c", cloud: "#ffd0c2" },
    "10:30 PM": { sky: "#232868", band: "#343b88", moon: [1560, 190], cloud: "#454d96", stars: true },
    after: { sky: "#2c357f", band: "#3e4b9b", moon: [1600, 210], cloud: "#4b5aa6", stars: true }
  };

  const Stage = {
    ANCHOR, rng, torn, blob, el, html, RM, layers: {}, time: null,

    build(svg) {
      this.svg = svg;
      svg.innerHTML = `
      <defs>
        <filter id="paper" x="-4%" y="-6%" width="108%" height="116%" color-interpolation-filters="sRGB">
          <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" seed="7" result="noise"/>
          <feColorMatrix in="noise" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0.22 0 0 0 -0.06" result="speck"/>
          <feComposite in="speck" in2="SourceGraphic" operator="in" result="grain"/>
          <feGaussianBlur in="SourceAlpha" stdDeviation="5" result="blur"/>
          <feOffset in="blur" dy="6" result="off"/>
          <feFlood flood-color="#1d1a2f" flood-opacity="0.26"/>
          <feComposite in2="off" operator="in" result="shadow"/>
          <feMerge><feMergeNode in="shadow"/><feMergeNode in="SourceGraphic"/><feMergeNode in="grain"/></feMerge>
        </filter>
        <filter id="lift" x="-20%" y="-20%" width="140%" height="150%" color-interpolation-filters="sRGB">
          <feGaussianBlur in="SourceAlpha" stdDeviation="3.5" result="blur"/>
          <feOffset in="blur" dy="5" result="off"/>
          <feFlood flood-color="#1d1a2f" flood-opacity="0.3"/>
          <feComposite in2="off" operator="in" result="shadow"/>
          <feMerge><feMergeNode in="shadow"/><feMergeNode in="SourceGraphic"/></feMerge>
        </filter>
      </defs>`;
      const L = this.layers;
      ["sky", "celestial", "clouds", "far", "land", "ocean", "fossil", "flux", "overlayBack",
        "propsBack", "spencer", "propsFront", "puffs", "labels", "tags", "bubble"].forEach((name) => {
        L[name] = el("g", { class: "layer layer--" + name }, svg);
      });
      L.puffs.setAttribute("filter", "url(#lift)");
      ["sky", "celestial", "clouds", "far", "land", "ocean", "fossil", "overlayBack", "propsBack", "spencer", "propsFront", "puffs", "labels", "bubble"]
        .forEach((n) => L[n].setAttribute("aria-hidden", "true"));
      this.drawSky();
      this.drawLand();
      this.drawOcean();
      this.drawFossil();
      this.drawFluxArrow();
      this.drawTags();
      this.setTime("7:00 AM", true);
      this.fit();
      window.addEventListener("resize", () => this.fit());
    },

    /* Narrow screens: frame Spencer and the sky above him. */
    fit() {
      const narrow = window.innerWidth < 760;
      this.svg.setAttribute("viewBox", narrow ? "600 140 1320 940" : "0 0 1920 1080");
    },

    drawSky() {
      const L = this.layers;
      this.skyRect = el("rect", { x: -20, y: -20, width: 1960, height: 1120, fill: SKY["7:00 AM"].sky }, L.sky);
      this.skyBand = el("path", {
        d: torn(landPts((x) => 470 + Math.sin(x / 260) * 26, -20, 1940, 1100, 60), { amp: 7, seed: 11, step: 22 }),
        fill: SKY["7:00 AM"].band, filter: "url(#paper)"
      }, L.sky);
      this.sun = el("path", { d: blob(0, 0, 92, 92, 5, 3), fill: "#ffd23f", filter: "url(#paper)" }, L.celestial);
      this.moon = el("g", { opacity: 0 }, L.celestial);
      el("path", { d: blob(0, 0, 70, 70, 9, 2.5), fill: "#fff3c4", filter: "url(#paper)" }, this.moon);
      el("path", { d: blob(28, -14, 60, 60, 10, 2.5), fill: SKY["10:30 PM"].sky }, this.moon);
      this.stars = el("g", { opacity: 0 }, L.celestial);
      const r = rng(21);
      for (let i = 0; i < 26; i++) {
        const x = 760 + r() * 1140, y = 40 + r() * 400, s = 5 + r() * 6;
        el("path", { d: `M${x} ${y - s}L${x + s * 0.3} ${y - s * 0.3}L${x + s} ${y}L${x + s * 0.3} ${y + s * 0.3}L${x} ${y + s}L${x - s * 0.3} ${y + s * 0.3}L${x - s} ${y}L${x - s * 0.3} ${y - s * 0.3}Z`, fill: "#fff3c4" }, this.stars);
      }
      this.cloudEls = [[960, 150, 1.0, 31], [1320, 330, 0.75, 32], [420, 90, 0.8, 33], [1740, 110, 0.6, 34]].map(([x, y, s, seed]) => {
        const g = el("g", { transform: `translate(${x} ${y}) scale(${s})`, filter: "url(#paper)", fill: "#fff7ec" }, L.clouds);
        el("path", { d: blob(0, 0, 110, 40, seed, 3) }, g);
        el("path", { d: blob(-40, -28, 60, 42, seed + 1, 3) }, g);
        el("path", { d: blob(30, -36, 70, 48, seed + 2, 3) }, g);
        return g;
      });
    },

    drawLand() {
      const L = this.layers;
      el("path", { d: torn(landPts((x) => 640 + Math.sin(x / 210) * 34 + (x > 1200 ? (x - 1200) * 0.12 : 0), -20, 1460, 1000, 50), { amp: 6, seed: 41, step: 18 }), fill: "#1f9e8f", filter: "url(#paper)" }, L.far);
      /* power plant on the far hill: emits for electricity scenes */
      const pp = el("g", { transform: "translate(1300 640)", filter: "url(#paper)" }, L.far);
      el("path", { d: torn([[-70, 0], [-70, -70], [-20, -70], [-20, -40], [40, -40], [40, 0]], { amp: 1.5, seed: 44, step: 14 }), fill: "#8a8698" }, pp);
      el("path", { d: torn([[0, -40], [6, -150], [30, -150], [36, -40]], { amp: 1.5, seed: 45, step: 14 }), fill: "#a29fb1" }, pp);
      el("rect", { x: 4, y: -132, width: 30, height: 12, fill: "#ff5d73" }, pp);
      this.plantMouth = { x: 1318, y: 495 };

      this.nearLand = el("path", { d: torn(landPts((x) => 780 + Math.sin(x / 170) * 22 + (x > 1000 ? (x - 1000) * 0.07 : 0), -20, 1440, 1000, 40), { amp: 6, seed: 42, step: 18 }), fill: "#3cc46b", filter: "url(#paper)" }, L.land);
      const trees = [[780, 790, 1.0, "#2fa85a"], [880, 760, 1.25, "#47d27a"], [1350, 800, 0.95, "#2fa85a"], [300, 770, 1.2, "#47d27a"], [520, 790, 1.0, "#2fa85a"]];
      this.treeEls = trees.map(([x, y, s, c], i) => {
        const g = el("g", { transform: `translate(${x} ${y}) scale(${s})`, filter: "url(#paper)" }, L.land);
        el("path", { d: torn([[-7, 0], [-6, -70], [6, -70], [7, 0]], { amp: 1, seed: 50 + i, step: 12 }), fill: "#6b4430" }, g);
        el("path", { d: blob(0, -100, 48, 56, 60 + i, 4), fill: c }, g);
        return g;
      });
      this.landSpots = { x0: 720, x1: 1400, y0: 700, y1: 880 };
    },

    drawOcean() {
      const L = this.layers;
      el("path", { d: torn(landPts((x) => 760 + Math.sin(x / 50) * 6, 1380, 1700, 1000, 30), { amp: 4, seed: 71, step: 16 }), fill: "#2f7cf6", filter: "url(#paper)" }, L.ocean);
      el("path", { d: torn(landPts((x) => 820 + Math.sin(x / 60) * 7, 1400, 1700, 1000, 30), { amp: 4, seed: 72, step: 16 }), fill: "#2569d9", filter: "url(#paper)" }, L.ocean);
      const w = el("g", { stroke: "#c9e0ff", "stroke-width": 6, fill: "none", "stroke-linecap": "round" }, L.ocean);
      [[1440, 800], [1560, 790], [1490, 870], [1580, 880]].forEach(([x, y]) => el("path", { d: `M${x} ${y}q22 -12 44 0t44 0` }, w));
      /* far-right shore: where Spencer stands for the payoff steps */
      el("path", { d: torn(landPts((x) => 862 - Math.max(0, 1700 - x) * 0.9 + Math.sin(x / 70) * 4, 1630, 1940, 1000, 30), { amp: 4, seed: 73, step: 16 }), fill: "#f0bd5a", filter: "url(#paper)" }, L.ocean);
      this.oceanSpots = { x0: 1410, x1: 1620, y0: 790, y1: 900 };
    },

    drawFossil() {
      const L = this.layers;
      el("path", { d: torn([[-20, 930], [1940, 916], [1940, 1100], [-20, 1100]], { amp: 7, seed: 81, step: 20 }), fill: "#5b3a29", filter: "url(#paper)" }, L.fossil);
      const seams = el("g", { filter: "url(#paper)" }, L.fossil);
      [[120, 1010, 210, 20], [520, 1040, 260, 18], [900, 990, 200, 16], [1280, 1030, 240, 20], [1640, 995, 190, 16]].forEach(([x, y, w, h], i) => {
        el("path", { d: torn([[x, y], [x + w * 0.4, y - h * 0.6], [x + w, y - h * 0.2], [x + w * 0.9, y + h * 0.5], [x + w * 0.2, y + h * 0.6]], { amp: 3, seed: 90 + i, step: 14 }), fill: "#1d1a2f" }, seams);
      });
    },

    /* One-way arrow from fossil fuels up into the sky (fast flux). */
    drawFluxArrow() {
      const g = el("g", { opacity: 0, filter: "url(#lift)" }, this.layers.flux);
      el("path", { d: torn([[1135, 1010], [1135, 620], [1100, 620], [1160, 520], [1220, 620], [1185, 620], [1185, 1010]], { amp: 2, seed: 99, step: 18 }), fill: "#ff6b3d", stroke: "#1d1a2f", "stroke-width": 4 }, g);
      this.fluxArrow = g;
    },

    drawTags() {
      const U = D.copy.ui.reservoirs;
      const tags = [
        ["atmosphere", 1010, 70, "flux"],
        ["land", 760, 860, "sink"],
        ["ocean", 1430, 960, "sink"],
        ["fossil", 790, 985, "fossilFuels"]
      ];
      this.tagEls = {};
      tags.forEach(([key, x, y, term]) => {
        const label = U[key];
        const w = 24 + label.length * 17;
        const g = el("g", { class: "res-tag", transform: `translate(${x} ${y})`, tabindex: "0", role: "button", "data-term": term, "aria-label": label }, this.layers.tags);
        el("path", { d: torn([[0, 0], [w, 0], [w, 46], [0, 46]], { amp: 1.6, seed: x + y, step: 12 }), class: "res-tag__paper" }, g);
        const t = el("text", { x: w / 2, y: 31, "text-anchor": "middle", class: "res-tag__text" }, g);
        t.textContent = label.toUpperCase();
        this.tagEls[key] = g;
      });
    },

    setTime(time, instant) {
      const key = SKY[time] ? time : "after";
      if (this.time === key) return;
      this.time = key;
      const s = SKY[key];
      const d = instant || RM ? 0 : 0.9;
      gsap.to(this.skyRect, { attr: { fill: s.sky }, duration: d, ease: "power2.out" });
      gsap.to(this.skyBand, { attr: { fill: s.band }, duration: d, ease: "power2.out" });
      this.cloudEls.forEach((c) => gsap.to(c, { attr: { fill: s.cloud }, duration: d }));
      if (s.sun) {
        gsap.to(this.sun, { opacity: 1, attr: { transform: `translate(${s.sun[0]} ${s.sun[1]})` }, fill: s.sunFill, duration: instant ? 0 : RM ? 0 : 1.2, ease: "power3.out" });
      } else gsap.to(this.sun, { opacity: 0, duration: d });
      if (s.moon) {
        this.moon.setAttribute("transform", `translate(${s.moon[0]} ${s.moon[1]})`);
        gsap.to(this.moon, { opacity: 1, duration: d });
        this.moon.lastElementChild.setAttribute("fill", s.sky);
      } else gsap.to(this.moon, { opacity: 0, duration: d });
      gsap.to(this.stars, { opacity: s.stars ? 1 : 0, duration: d });
      document.documentElement.style.setProperty("--sky", s.sky);
    },

    /* In "where it went", the share labels replace the reservoir tags. */
    showTags(on) {
      ["atmosphere", "land", "ocean"].forEach((k) => gsap.to(this.tagEls[k], { autoAlpha: on ? 1 : 0, duration: RM ? 0 : 0.3 }));
    },

    showFlux(on) {
      gsap.to(this.fluxArrow, { opacity: on ? 1 : 0, duration: RM ? 0 : 0.5 });
      if (on && !RM) gsap.fromTo(this.fluxArrow, { y: 40 }, { y: 0, duration: 0.7, ease: "back.out(1.6)" });
    },

    /* Spencer's speech bubble (quips). */
    say(text, opts) {
      const L = this.layers.bubble;
      L.innerHTML = "";
      if (!text) return;
      const o = Object.assign({ x: ANCHOR.x + 80, y: ANCHOR.y - 450, w: 400 }, opts);
      const fo = el("foreignObject", { x: o.x, y: o.y - 200, width: o.w, height: 220 }, L);
      fo.innerHTML = `<div xmlns="http://www.w3.org/1999/xhtml" class="bubble"><p>${text}</p></div>`;
      if (!RM) gsap.fromTo(fo, { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.45, ease: "back.out(1.7)" });
    }
  };

  window.Carbon = window.Carbon || {};
  window.Carbon.stage = Stage;
})();
