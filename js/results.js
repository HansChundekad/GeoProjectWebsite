/* Results, where it went, bathtub card, feedback loops, swap it, takeaways, and the sources/about panel. */
(function () {
  "use strict";
  const D = window.CARBON_DATA;
  const St = window.Carbon.state;
  const Sc = window.Carbon.scenes;
  const Stg = window.Carbon.stage;
  const { el, torn, blob, RM } = Stg;
  const { esc, tag, srcLinks } = Sc;
  const U = D.copy.ui;

  const SCENE_COLOR = { shower: "#2ec4b6", commute: "#3a86ff", lunch: "#ff5d73", study: "#ffd23f", dinner: "#ff6b3d", night: "#8b6cff" };
  const srcOf = (k) => srcLinks([k]);

  function stepsList(items, sub) {
    return `<ol class="steps-list">${items.map((t, i) =>
      `<li class="${i < sub ? "is-past" : i === sub ? "is-now" : "is-next"}" ${i === sub ? 'aria-current="step"' : ""}>${esc(t)}</li>`).join("")}</ol>`;
  }

  const R = {
    SCENE_COLOR,

    results(card, picks) {
      const t = St.total(picks);
      const parts = D.scenes.filter((s) => picks[s.id]).map((s) => ({ s, kg: St.kgOf(s.id, picks[s.id]) }));
      card.className = "card card--results";
      card.innerHTML = `
        <h2 class="headline">${esc(St.headline(picks))}</h2>
        <div class="eqs">
          <span><b>${St.miles(t)}</b> ${esc(D.equivalencies.miles.label)}</span>
          <span><b>${St.gallons(t)}</b> ${esc(D.equivalencies.gallons.label)}</span>
        </div>
        <h3>${esc(U.breakdownTitle)}</h3>
        <div class="bar" role="img" aria-label="${esc(parts.map((p) => `${p.s.title} ${p.kg.toFixed(2)} kg`).join(", "))}">
          ${parts.map((p) => `<span style="flex:${Math.max(p.kg, 0.001)};background:${SCENE_COLOR[p.s.id]}"></span>`).join("")}
        </div>
        <ul class="legend">${parts.map((p) => `<li><i style="background:${SCENE_COLOR[p.s.id]}"></i>${esc(p.s.title)}<b>${p.kg.toFixed(2)}</b></li>`).join("")}</ul>
        <p class="lever"><strong>${esc(U.leverTitle)}.</strong> ${esc(St.leverLine(picks))}</p>
        <h3>${esc(U.benchmarkTitle)}</h3>
        <p>${esc(St.fill(D.copy.results.benchmarkLine, { benchmarkKg: Math.round(D.benchmark.kgPerDay) }))}</p>
        <p class="caveat">${esc(D.benchmark.caveat)}</p>
        <p class="src"><span class="src__head">${esc(U.sourceLabel)}</span> ${srcLinks(["owidUS", "epaVehicle", "epaGasoline"])}</p>`;
      if (!RM) gsap.from(card.querySelectorAll(".bar span"), { scaleX: 0, transformOrigin: "left center", duration: 0.7, stagger: 0.08, ease: "power3.out" });
    },

    fate(card, sub) {
      const pct = (k) => Math.round(D.fate[k].share * 100) + "%";
      card.className = "card card--fate";
      card.innerHTML = `
        <div class="card-head"><h2>${esc(U.fateTitle)}</h2>${tag("fate")}</div>
        <div class="flux-card">${esc(D.fastFlux.text)}</div>
        <p class="src"><span class="src__head">${esc(U.sourceLabel)}</span> ${srcOf(D.fastFlux.src)}</p>
        ${sub >= 1 ? `
          <p class="lede" style="margin-top:1.2rem">${esc(U.fateIntro)}</p>
          <ul class="shares">
            <li><b>${pct("atmosphere")}</b><span>${esc(U.fateLabels.atmosphere)} (${esc(U.reservoirs.atmosphere)})</span></li>
            <li><b style="color:#1f5fd1">${pct("ocean")}</b><span>${esc(U.fateLabels.ocean)}</span></li>
            <li><b style="color:#1d8a46">${pct("land")}</b><span>${esc(U.fateLabels.land)}</span></li>
          </ul>
          <p class="src"><span class="src__head">${esc(U.sourceLabel)}</span> ${srcOf(D.fate.src)}</p>` : ""}`;
    },

    analogy(card, sub, total) {
      const items = D.analogy.steps.map((s) => St.fill(s, { kg: St.fmtKg(total) }));
      card.className = "card card--analogy";
      card.innerHTML = `
        <div class="card-head"><h2>${esc(D.analogy.title)}</h2>${tag("analogy")}</div>
        ${stepsList(items, sub)}
        <p class="src"><span class="src__head">${esc(U.sourceLabel)}</span> ${srcOf(D.analogy.src)}</p>`;
    },

    feedbacks(card, sub) {
      card.className = "card card--feedbacks";
      card.innerHTML = `
        <div class="card-head"><h2>${esc(U.feedbacksTitle)}</h2>${tag("feedbacks")}</div>
        ${stepsList(D.feedbacks.map((f) => f.text), sub)}
        <p class="dest">${esc(D.fate.sinksWeakening)}</p>
        <p class="src"><span class="src__head">${esc(U.sourceLabel)}</span> ${srcLinks([...new Set(D.feedbacks.map((f) => f.src).concat(["noaaPermafrost"]))])}</p>`;
    },

    /* onPick(sceneId, choiceId); changed = sceneId highlighted (demo swaps) */
    swap(card, picks, baseTotal, onPick, changed) {
      card.className = "card card--swap";
      const rows = D.scenes.map((s) => `
        <li class="swap__row${changed === s.id ? " is-changed" : ""}" data-scene="${s.id}">
          <span class="swap__title"><span>${esc(s.time)}</span>${esc(s.title)}</span>
          <div class="seg" role="group" aria-label="${esc(s.title)}">
            ${s.choices.map((c) => `<button type="button" data-choice="${c.id}" aria-pressed="${picks[s.id] === c.id}">${esc(c.label)}<small>${c.kg.toFixed(2)}</small></button>`).join("")}
          </div>
        </li>`).join("");
      card.innerHTML = `
        <h2>${esc(U.swapTitle)}</h2>
        <p class="lede">${esc(U.swapIntro)}</p>
        <div class="swap-total" aria-live="polite"></div>
        <ul class="swap">${rows}</ul>`;
      card.querySelectorAll(".swap__row").forEach((row) => {
        row.querySelectorAll("button").forEach((b) => b.addEventListener("click", () => onPick(row.dataset.scene, b.dataset.choice)));
      });
      this.swapUpdate(card, picks, baseTotal);
    },

    swapUpdate(card, picks, baseTotal) {
      card.querySelectorAll(".swap__row").forEach((row) => {
        row.querySelectorAll("button").forEach((b) => b.setAttribute("aria-pressed", String(picks[row.dataset.scene] === b.dataset.choice)));
      });
      const t = St.total(picks);
      const p = St.pctLower(baseTotal, t);
      card.querySelector(".swap-total").innerHTML =
        `<span>${esc(U.swapNow)}</span><b>${St.fmtKg(t)}</b><span>${esc(U.kgUnit)}</span>${p > 0 ? `<span class="pct">${esc(St.fill(U.swapLower, { pct: p }))}</span>` : ""}`;
    },

    closing(card, onRestart) {
      card.className = "card card--closing";
      card.innerHTML = `
        <h2>${esc(U.takeawaysTitle)}</h2>
        <ol class="takeaways">${D.copy.results.takeaways.map((t) => `<li>${esc(t)}</li>`).join("")}</ol>
        <p class="closing">${esc(D.copy.results.closing)}</p>
        <button type="button" class="btn btn--ghost" id="restartBtn">${esc(U.restart)}</button>`;
      card.querySelector("#restartBtn").addEventListener("click", onRestart);
    },

    /* ---------- Feedback loop on the stage ---------- */
    buildLoop() {
      const g = el("g", { class: "loop", opacity: 0, visibility: "hidden" }, Stg.layers.overlayBack);
      const cx = 1150, cy = 470, ro = 250, ri = 196;
      this.loop = g;
      this.ring = el("g", { transform: `translate(${cx} ${cy})` }, g);
      const colors = ["#3a86ff", "#3cc46b", "#ff6b3d"];
      this.segs = colors.map((c, i) => {
        const a0 = (-90 + i * 120 + 8) * Math.PI / 180, a1 = (-90 + i * 120 + 100) * Math.PI / 180;
        const pts = [];
        for (let k = 0; k <= 12; k++) { const a = a0 + (a1 - a0) * k / 12; pts.push([Math.cos(a) * ro, Math.sin(a) * ro]); }
        const ah = a1 + 0.2, rm = (ro + ri) / 2;
        pts.push([Math.cos(a1) * (ro + 26), Math.sin(a1) * (ro + 26)], [Math.cos(ah) * rm, Math.sin(ah) * rm], [Math.cos(a1) * (ri - 26), Math.sin(a1) * (ri - 26)]);
        for (let k = 12; k >= 0; k--) { const a = a0 + (a1 - a0) * k / 12; pts.push([Math.cos(a) * ri, Math.sin(a) * ri]); }
        return el("path", { d: torn(pts, { amp: 2, seed: 900 + i, step: 16 }), fill: c, stroke: "#1d1a2f", "stroke-width": 4, filter: "url(#paper)" }, this.ring);
      });
      const centre = el("g", { transform: `translate(${cx} ${cy})`, filter: "url(#paper)" }, g);
      el("path", { d: blob(0, 0, 150, 150, 950, 3), fill: "#fffdf6" }, centre);
      const t = el("text", { x: 0, y: 18, "text-anchor": "middle", "font-family": "Bagel Fat One, sans-serif", "font-size": 54, fill: "#ff5d73" }, centre);
      t.textContent = U.loopCenter;
      /* icons: ocean wave, wilting tree, permafrost flame */
      const icon = (i, markup) => {
        const a = (-90 + i * 120 + 54) * Math.PI / 180;
        const ig = el("g", { transform: `translate(${cx + Math.cos(a) * 345} ${cy + Math.sin(a) * 330})`, filter: "url(#lift)" }, g);
        ig.innerHTML = `<path d="${blob(0, 0, 62, 62, 960 + i, 3)}" fill="#fffdf6" stroke="#1d1a2f" stroke-width="4"/>` + markup;
        return ig;
      };
      this.icons = [
        icon(0, `<path d="M-38 6 q12 -14 24 0 t24 0 t24 0" fill="none" stroke="#3a86ff" stroke-width="9" stroke-linecap="round"/><path d="M-38 26 q12 -14 24 0 t24 0 t24 0" fill="none" stroke="#3a86ff" stroke-width="9" stroke-linecap="round"/><circle cx="20" cy="-26" r="12" fill="#ff6b3d"/>`),
        icon(1, `<path d="M-5 40 h10 v-30 h-10z" fill="#6b4430"/><path d="${blob(0, -14, 34, 30, 970, 3)}" fill="#b5c95a"/><path d="M-30 30 h60" stroke="#c9733d" stroke-width="6" stroke-linecap="round"/>`),
        icon(2, `<path d="M0 -40 C24 -10 30 10 18 30 C8 44 -14 44 -22 28 C-30 10 -14 -6 -6 -18 C-4 -4 4 0 8 -6 C10 -18 4 -28 0 -40Z" fill="#ff6b3d" stroke="#1d1a2f" stroke-width="3"/><path d="M-44 40 h88" stroke="#9fd6fb" stroke-width="8" stroke-linecap="round"/>`)
      ];
    },

    showLoop(on, sub) {
      gsap.to(this.loop, { autoAlpha: on ? 1 : 0, duration: RM ? 0 : 0.5 });
      if (on && !RM && !this.spin) this.spin = gsap.to(this.ring, { rotation: 360, svgOrigin: "1150 470", duration: 60, repeat: -1, ease: "none" });
      if (!on && this.spin) { this.spin.kill(); this.spin = null; }
      if (!on) return;
      this.segs.forEach((s, i) => gsap.to(s, { opacity: i <= sub ? 1 : 0.25, duration: RM ? 0 : 0.4 }));
      this.icons.forEach((s, i) => {
        gsap.to(s, { opacity: i <= sub ? 1 : 0.3, duration: RM ? 0 : 0.4 });
        if (i === sub && !RM) gsap.fromTo(s, { scale: 0.7, transformOrigin: "50% 50%" }, { scale: 1, duration: 0.6, ease: "back.out(2)" });
      });
    },

    /* ---------- Sources & About panel ---------- */
    panelSources() {
      const rows = D.scenes.map((s) => `
        <h3>${esc(s.time)} · ${esc(s.title)}</h3>
        <table><tbody>${s.choices.map((c) => `<tr><td>${esc(c.label)}</td><td class="num">${c.kg.toFixed(2)} kg</td><td>${esc(c.calc)}${c.status === "modeled" ? ` <span class="est">${esc(U.estimate)}</span>` : ""}</td></tr>`).join("")}</tbody></table>`).join("");
      return `
        <h2 id="panelTitle">${esc(U.sources)}</h2>
        <p>${esc(U.sourcesIntro)}</p>
        <h3>${esc(U.calcHead)}</h3>
        <p class="quiet">${esc(D.factors.shower.note)}. ${esc(D.factors.portionKgFood.note)}. ${esc(D.factors.foodKgPerKg.plant.note)}</p>
        ${rows}
        <h3>${esc(U.caveatsHead)}</h3>
        <p>${esc(D.benchmark.caveat)}</p>
        <h3>${esc(U.sourcesHead)}</h3>
        <ol>${Object.values(D.sources).map((s) => `<li>${esc(s.label)}. <a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.url)}</a></li>`).join("")}</ol>`;
    },

    panelAbout() {
      const A = D.about, H = U.aboutHeads;
      const credits = /^TODO/.test(A.credits) ? U.creditsPlaceholder : A.credits;
      return `
        <h2 id="panelTitle">${esc(U.about)}</h2>
        <h3>${esc(H.concept)}</h3><p>${esc(A.concept)}</p>
        <h3>${esc(H.audience)}</h3><p>${esc(A.audience)}</p>
        <h3>${esc(H.goals)}</h3><ol>${A.goals.map((g) => `<li>${esc(g)}</li>`).join("")}</ol>
        <h3>${esc(H.techniques)}</h3><ul>${A.techniques.map((t) => `<li><strong>${esc(t.name)}</strong> ${esc(t.how)}</li>`).join("")}</ul>
        <h3>${esc(H.credits)}</h3><p>${esc(credits)}</p>`;
    }
  };
  window.Carbon.results = R;
})();
