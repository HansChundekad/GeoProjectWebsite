/* Hero + the six day scenes (choose and autoplay). Renders the card; the app owns state. */
(function () {
  "use strict";
  const D = window.CARBON_DATA;
  const St = window.Carbon.state;
  const U = D.copy.ui;

  const TERM = { shower: "source", commute: "flux", lunch: "sink", study: "source", dinner: "sink", night: "source", fate: "sink", analogy: "flux", feedbacks: "feedbackLoop" };
  /* which data.js sources back each scene's numbers */
  const SRC = {
    shower: ["showerFlow", "ghgHub"], commute: ["epaVehicle", "ghgHub", "fta"], lunch: ["owidFood", "poore"],
    study: ["doeWatts", "egrid", "eia"], dinner: ["owidFood", "poore"], night: ["firstEnergy", "doeWatts", "egrid"]
  };

  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const kgTxt = (kg) => kg.toFixed(2);
  const srcLinks = (keys) => keys.map((k) => `<a href="${esc(D.sources[k].url)}" target="_blank" rel="noopener">${esc(D.sources[k].label.split(/[:(]/)[0].trim())}</a>`).join(" · ");

  const tag = (key) => `<button type="button" class="tag" data-term="${TERM[key]}">${esc(D.copy.conceptTags[key])}</button>`;

  /* co2e glossary term inside calc text */
  const calcText = (s) => esc(s);

  const Scenes = {
    TERM, SRC, esc, kgTxt, srcLinks, tag,

    hero(card, A) {
      const h = D.copy.hero;
      const m = h.title.match(/^(.*\S)\s+(\S+)\s+(\S+)$/);
      card.className = "card card--hero";
      card.innerHTML = `
        <div class="hero-label">
          <div class="hero-small">${esc(m ? m[1] : "")}</div>
          <h1 class="hero-title">${esc(m ? m[2] : h.title)}<span>${esc(m ? m[3] : "")}</span></h1>
          <p class="hero-team">${esc(h.team)}</p>
        </div><br>
        <p class="hero-meet">${esc(h.meet)}</p>
        <p class="hero-sub">${esc(h.subtitle)}</p>
        <button type="button" class="btn btn--ink hero-start" id="startBtn">${esc(h.button)} →</button>`;
      card.querySelector("#startBtn").addEventListener("click", () => A.next());
    },

    /* opts: { mode: "choose"|"auto", picked, autoLine, onChoose, skip } */
    scene(card, sceneId, opts) {
      const s = St.scene(sceneId);
      const o = opts || {};
      const auto = o.mode === "auto";
      card.className = "card card--scene";
      const rows = s.choices.map((c, i) => {
        const on = o.picked === c.id;
        const est = c.status === "modeled";
        const note = sceneId === "commute" && c.id === "bus" ? `<span class="choice__note">${esc(D.copy.busRange)}</span>` : "";
        return `<li><button type="button" class="choice${auto && !on ? " choice--muted" : ""}" data-choice="${c.id}" aria-pressed="${on}" ${auto ? "disabled" : ""}>
          <span class="choice__key" aria-hidden="true">${i + 1}</span>
          <span class="choice__label">${esc(c.label)}</span>
          <span class="choice__kg">${kgTxt(c.kg)} <small>kg</small></span>
          <span class="est${est ? "" : " est--blank"}" ${est ? `title="${esc(U.estimateNote)}"` : 'aria-hidden="true"'}>${esc(U.estimate)}</span>
          ${note}
        </button></li>`;
      }).join("");
      const calcs = s.choices.map((c) => `<li><strong>${esc(c.label)}</strong> <code>${calcText(c.calc)}</code> = ${kgTxt(c.kg)} kg${c.status === "modeled" ? ` <span class="est">${esc(U.estimate)}</span>` : ""}${c.note ? `<br><span class="quiet">${esc(c.note)}</span>` : ""}</li>`).join("");
      const assumptions = [];
      if (sceneId === "shower") assumptions.push(D.factors.shower.note);
      if (sceneId === "lunch" || sceneId === "dinner") assumptions.push(D.factors.portionKgFood.note, D.factors.foodKgPerKg.plant.note);
      card.innerHTML = `
        <div class="card-head"><span class="clock">${esc(s.time)}</span>${tag(sceneId)}</div>
        ${o.autoLine ? `<p class="autoline">${esc(D.copy.autoplayLine)}</p>` : ""}
        <h2 id="sceneTitle">${esc(s.title)}</h2>
        <p class="lede">${esc(s.narrative)}</p>
        <ul class="choices" aria-labelledby="sceneTitle">${rows}</ul>
        <p class="dest" ${o.picked ? "" : "hidden"}>${esc(s.destination)}</p>
        <details class="calc"><summary>${esc(U.calcToggle)}</summary>
          <div class="calc__body"><ul>${calcs}</ul>
            ${assumptions.length ? `<p class="quiet">${assumptions.map(esc).join(". ")}.</p>` : ""}
            <p class="src"><span class="src__head">${esc(U.sourceLabel)}</span> ${srcLinks(SRC[sceneId])}${sceneId === "lunch" || sceneId === "dinner" ? ` · <button type="button" class="term" data-term="co2e">CO2e</button>` : ""}</p>
          </div></details>
        ${o.skip ? `<p><button type="button" class="btn btn--ghost btn--sm" id="skipBtn">${esc(U.skip)} →</button></p>` : ""}`;
      if (!auto && o.onChoose) {
        card.querySelectorAll(".choice").forEach((b) => b.addEventListener("click", () => o.onChoose(b.dataset.choice)));
      }
      if (o.skip) card.querySelector("#skipBtn").addEventListener("click", o.skip);
    },

    markPicked(card, choiceId) {
      card.querySelectorAll(".choice").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.choice === choiceId)));
      const d = card.querySelector(".dest");
      if (d && d.hidden) {
        d.hidden = false;
        if (!window.Carbon.stage.RM) gsap.fromTo(d, { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: 0.45, ease: "power2.out" });
      }
    }
  };
  window.Carbon.scenes = Scenes;
})();
