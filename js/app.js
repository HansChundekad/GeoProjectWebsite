/* Step router: owns picks, the current step and sub-step, and keeps the stage, card, and counter in sync. */
(function () {
  "use strict";
  const C = window.Carbon;
  const D = window.CARBON_DATA;
  const St = C.state, Stage = C.stage, Sp = C.spencer, Cy = C.cycle, Co = C.counter, Ba = C.bathtub, Sc = C.scenes, R = C.results, G = C.glossary;
  const RM = Stage.RM;
  const U = D.copy.ui;

  const params = new URLSearchParams(location.search);
  const isDemo = params.get("demo") === "1";
  const manual = isDemo && params.get("manual") === "1";

  const IDLE = {
    shower: { pose: "stand", props: ["bathroom", "shower", "tub", "toiletries"] },
    commute: { pose: "stand", props: ["city"] },
    lunch: { pose: "eat", props: ["table", "plate"] }
  };
  const ASIDE_X = 1790, ASIDE_S = 0.78;

  const A = {
    isDemo, manual,
    steps: St.flowSteps(isDemo),
    idx: 0, sub: 0, picks: {}, base: null, timers: [],

    init() {
      this.card = document.getElementById("card");
      this.nextBtn = document.getElementById("nextBtn");
      this.backBtn = document.getElementById("backBtn");
      this.controls = document.getElementById("controls");
      this.ind = document.getElementById("demoInd");
      this.panel = document.getElementById("panel");
      this.fateIdx = this.steps.findIndex((s) => s.step === "fate");

      Stage.build(document.getElementById("stage"));
      Sp.build();
      Ba.build();
      R.buildLoop();
      Cy.init();
      Co.init();
      G.init(document.getElementById("tip"));
      G.wire(Stage.svg);

      this.nextBtn.textContent = U.next + " →";
      this.backBtn.textContent = "← " + U.back;
      this.nextBtn.addEventListener("click", () => this.next());
      this.backBtn.addEventListener("click", () => this.back());
      document.getElementById("sourcesBtn").textContent = U.sources;
      document.getElementById("aboutBtn").textContent = U.about;
      document.getElementById("sourcesBtn").addEventListener("click", () => this.openPanel(R.panelSources()));
      document.getElementById("aboutBtn").addEventListener("click", () => this.openPanel(R.panelAbout()));
      const close = document.getElementById("panelClose");
      close.textContent = U.close;
      close.addEventListener("click", () => this.panel.close());
      this.panel.addEventListener("click", (e) => { if (e.target === this.panel) this.panel.close(); });
      document.addEventListener("keydown", (e) => this.onKey(e));
      this.go(0);
      if (isDemo) C.demo.start(this);
    },

    /* ---------- timers ---------- */
    later(fn, ms) { const t = setTimeout(fn, RM ? Math.min(ms, 400) : ms); this.timers.push(t); return t; },
    clearTimers() { this.timers.forEach(clearTimeout); this.timers = []; },

    /* ---------- picks ---------- */
    syncWorld(instant) {
      Cy.sync(this.picks, (s, c) => Sp.source(s, c));
      Co.set(St.total(this.picks), { instant });
    },
    setPick(sceneId, choiceId) {
      this.picks[sceneId] = choiceId;
      this.syncWorld();
      window.dispatchEvent(new CustomEvent("carbon:choice", { detail: { sceneId, choiceId, kg: St.kgOf(sceneId, choiceId) } }));
    },
    setPicks(p) { this.picks = Object.assign({}, p); this.syncWorld(); },

    /* ---------- navigation ---------- */
    step() { return this.steps[this.idx]; },
    type() { return this.step().step; },
    subMax() { return St.subCount(this.type()); },

    go(i, sub, opts) {
      if (i < 0 || i >= this.steps.length) return;
      this.clearTimers();
      const changed = i !== this.idx || !this.entered;
      this.idx = i;
      this.sub = sub || 0;
      this.entered = true;
      G.hide();
      this.render(changed, opts || {});
    },

    next() {
      if (this.panel.open) return;
      const t = this.type();
      if (!isDemo && t === "pick" && !this.picks[this.step().scene]) { this.nudge(); return; }
      if (this.sub < this.subMax() - 1) { this.sub++; this.clearTimers(); this.render(false, {}); return; }
      if (this.idx < this.steps.length - 1) this.go(this.idx + 1);
    },
    back() {
      if (this.panel.open) return;
      if (this.sub > 0) { this.sub--; this.clearTimers(); this.render(false, {}); return; }
      if (this.idx > 0) {
        const prev = this.steps[this.idx - 1];
        this.go(this.idx - 1, St.subCount(prev.step) - 1);
      }
    },
    restart() {
      this.clearTimers();
      this.picks = {};
      this.base = null;
      Cy.clear();
      Cy.setMode("sky");
      Co.set(0, { instant: true });
      this.entered = false;
      this.go(0);
      if (isDemo) C.demo.restart(this);
    },

    nudge() {
      if (RM) return;
      gsap.fromTo(this.card.querySelector(".choices"), { x: -10 }, { x: 0, duration: 0.5, ease: "elastic.out(1, 0.3)" });
    },

    /* ---------- rendering ---------- */
    render(changed, opts) {
      const st = this.step(), t = st.step, sub = this.sub;
      const card = this.card;
      document.getElementById("app").dataset.step = t;

      /* stage overlays that belong to particular steps */
      Stage.showFlux(t === "fate");
      Ba.show(t === "analogy" || t === "swap");
      R.showLoop(t === "feedbacks", sub);
      Cy.dim(t === "analogy" || t === "feedbacks" || t === "swap");
      Cy.showFateLabels(t === "fate" && sub >= 1);
      Stage.showTags(!(t === "fate" && sub >= 1));
      Cy.setMode(this.idx > this.fateIdx || (this.idx === this.fateIdx && sub >= 1) ? "split" : "sky");
      Co.show(t !== "hero");
      if (t !== "pick" && t !== "autoplay" && t !== "hero") Stage.say(null);

      if (isDemo && changed) {
        /* every step lands on the same numbers: replay the script up to the previous step */
        const replay = t === "pick" || t === "swap" || t === "autoplay" ? this.idx - 1 : this.idx;
        this.setPicks(St.demoStateAt(Math.max(0, replay)).picks);
        if (t === "results" || this.base == null) this.base = St.total(St.demoStateAt(this.steps.findIndex((s) => s.step === "results")).picks);
      }

      const views = {
        hero: () => {
          Stage.setTime("7:00 AM");
          Sp.home();
          Sp.setPose("wave");
          Stage.say(D.copy.hero.quip);
          Sc.hero(card, this);
        },
        pick: () => {
          const id = st.scene, s = St.scene(id);
          Stage.setTime(s.time);
          Sp.home();
          const picked = this.picks[id];
          Sc.scene(card, id, { mode: "choose", picked, onChoose: (c) => this.choose(id, c) });
          if (picked) this.actOut(id, picked);
          else { const idle = IDLE[id] || { pose: "stand", props: [] }; Sp.setPose(idle.pose, { props: idle.props }); Stage.say(null); }
          if (isDemo && st.choice) this.later(() => this.choose(id, st.choice), 900);
        },
        autoplay: () => {
          Sp.home();
          this.showAuto(sub);
        },
        results: () => {
          Stage.setTime("after");
          if (this.base == null) this.base = St.total(this.picks);
          Sp.moveTo(ASIDE_X, ASIDE_S);
          Sp.setPose("point");
          R.results(card, this.picks);
        },
        fate: () => {
          Stage.setTime("after");
          Sp.moveTo(ASIDE_X, ASIDE_S);
          Sp.setPose(sub ? "point" : "stand");
          R.fate(card, sub);
        },
        analogy: () => {
          Stage.setTime("after");
          Sp.moveTo(ASIDE_X, ASIDE_S);
          Sp.setPose("stand");
          const total = St.total(this.picks);
          const lv = St.lever(this.picks);
          Ba.setStep(sub, total, lv ? total - lv.saved : total);
          R.analogy(card, sub, total);
        },
        feedbacks: () => {
          Stage.setTime("after");
          Sp.moveTo(ASIDE_X, ASIDE_S);
          Sp.setPose("point");
          R.feedbacks(card, sub);
        },
        swap: () => {
          Stage.setTime("after");
          Sp.moveTo(ASIDE_X, ASIDE_S);
          Sp.setPose("stand");
          if (this.base == null) this.base = St.total(this.picks);
          const onPick = (s, c) => this.swapPick(s, c);
          R.swap(card, this.picks, this.base, onPick, null);
          Ba.setSwap(St.total(this.picks));
          if (isDemo && st.swaps) st.swaps.forEach((w, i) => this.later(() => {
            const row = card.querySelector(`.swap__row[data-scene="${w.scene}"]`);
            if (row) row.classList.add("is-changed");
            this.swapPick(w.scene, w.choice);
          }, 900 + i * 2200));
        },
        closing: () => {
          Stage.setTime("after");
          Sp.home();
          Sp.setPose("wave");
          R.closing(card, () => this.restart());
        }
      };
      views[t]();
      G.wire(card);
      if (changed) {
        card.scrollTop = 0;
        if (!RM) gsap.fromTo(card, { opacity: 0, x: -28 }, { opacity: 1, x: 0, duration: 0.5, ease: "power3.out" });
      }
      this.updateControls();
    },

    actOut(sceneId, choiceId) {
      Sp.act(sceneId, choiceId);
      Stage.say(D.copy.quips[sceneId]);
    },

    choose(sceneId, choiceId) {
      Sc.markPicked(this.card, choiceId);
      this.actOut(sceneId, choiceId);
      this.setPick(sceneId, choiceId);
      this.updateControls();
    },

    swapPick(sceneId, choiceId) {
      const before = St.total(this.picks);
      this.setPick(sceneId, choiceId);
      const after = St.total(this.picks);
      R.swapUpdate(this.card, this.picks, this.base);
      Ba.setFlow(after, after);
      if (after < before) { Sp.setPose("cheer"); this.later(() => Sp.setPose("stand"), 1600); }
    },

    /* Study, dinner, bedtime: one sub-step each, browsed with the arrows (no timer). Each uses its default pick. */
    showAuto(k) {
      const autos = St.autoScenes();
      const s = autos[k];
      Stage.setTime(s.time);
      autos.forEach((a, i) => { if (i > k) delete this.picks[a.id]; });
      const choice = this.picks[s.id] || s.default;
      Sc.scene(this.card, s.id, { mode: "auto", picked: choice, autoLine: k === 0 });
      G.wire(this.card);
      this.actOut(s.id, choice);
      this.setPick(s.id, choice);
    },

    updateControls() {
      const t = this.type();
      this.controls.hidden = t === "hero" && !isDemo;
      this.backBtn.disabled = this.idx === 0 && this.sub === 0;
      const last = this.idx === this.steps.length - 1 && this.sub >= this.subMax() - 1;
      this.nextBtn.disabled = last || (!isDemo && t === "pick" && !this.picks[this.step().scene]);
      this.nextBtn.textContent = U.next + " →";
      if (isDemo) {
        this.ind.hidden = false;
        const n = this.subMax();
        this.ind.innerHTML = `<span>${this.idx + 1} / ${this.steps.length}</span>` +
          (n > 1 ? `<span class="dots" aria-label="${this.sub + 1} of ${n}">${Array.from({ length: n }, (_, i) => `<i class="${i <= this.sub ? "on" : ""}"></i>`).join("")}</span>` : "");
      }
    },

    openPanel(markup) {
      document.getElementById("panelBody").innerHTML = markup;
      G.wire(this.panel);
      this.panel.showModal();
      this.panel.scrollTop = 0;
    },

    onKey(e) {
      if (this.panel.open || e.metaKey || e.ctrlKey || e.altKey) return;
      const k = e.key;
      const onControl = e.target.closest && e.target.closest("button, summary, a, [role=button], input");
      if (k === "ArrowRight" || k === "PageDown") { e.preventDefault(); this.next(); }
      else if (k === "ArrowLeft" || k === "PageUp") { e.preventDefault(); this.back(); }
      else if (k === " " && (manual || !onControl)) { e.preventDefault(); this.next(); }
      else if (/^[1-4]$/.test(k) && this.type() === "pick" && !isDemo) {
        const s = St.scene(this.step().scene);
        const c = s.choices[Number(k) - 1];
        if (c) this.choose(s.id, c.id);
      } else if ((k === "r" || k === "R") && isDemo) this.restart();
    }
  };

  C.app = A;
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", () => A.init());
  else A.init();
})();
