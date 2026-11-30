/* Plain-language tooltips: hover, focus, and tap. */
(function () {
  "use strict";
  const D = window.CARBON_DATA;
  const G = {
    init(tip) {
      this.tip = tip;
      document.addEventListener("click", (e) => {
        if (!e.target.closest("[data-term]")) this.hide();
      });
      document.addEventListener("keydown", (e) => { if (e.key === "Escape") this.hide(); });
    },
    show(target) {
      const term = target.getAttribute("data-term");
      const text = D.glossary[term];
      if (!text) return;
      this.tip.innerHTML = `<strong>${D.copy.ui.termNames[term] || term}</strong>${text}`;
      this.tip.hidden = false;
      const r = target.getBoundingClientRect();
      const t = this.tip.getBoundingClientRect();
      let x = r.left + r.width / 2 - t.width / 2;
      x = Math.max(12, Math.min(window.innerWidth - t.width - 12, x));
      let y = r.top - t.height - 12;
      if (y < 12) y = r.bottom + 12;
      this.tip.style.left = x + "px";
      this.tip.style.top = y + "px";
      this.owner = target;
    },
    hide() { if (this.tip) { this.tip.hidden = true; this.owner = null; } },
    /* Wire every [data-term] element under root (idempotent). */
    wire(root) {
      root.querySelectorAll("[data-term]").forEach((el) => {
        if (el._g) return;
        el._g = true;
        el.addEventListener("mouseenter", () => this.show(el));
        el.addEventListener("mouseleave", () => this.hide());
        el.addEventListener("focus", () => this.show(el));
        el.addEventListener("blur", () => this.hide());
        el.addEventListener("click", (e) => {
          e.stopPropagation();
          if (this.owner === el) this.hide(); else this.show(el);
        });
        el.addEventListener("keydown", (e) => {
          if (e.key === "Enter") { e.preventDefault(); this.owner === el ? this.hide() : this.show(el); }
        });
      });
    }
  };
  window.Carbon.glossary = G;
})();
