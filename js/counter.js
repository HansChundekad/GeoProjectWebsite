/* The running kg total and its everyday equivalency. */
(function () {
  "use strict";
  const D = window.CARBON_DATA;
  const St = window.Carbon.state;
  const RM = window.Carbon.stage.RM;
  const Counter = {
    val: { kg: 0 },
    init() {
      this.box = document.getElementById("counter");
      this.num = document.getElementById("counterKg");
      this.eq = document.getElementById("counterEq");
      this.live = document.getElementById("live");
      document.getElementById("counterLabel").textContent = D.copy.ui.counterLabel;
      document.getElementById("counterUnit").textContent = D.copy.ui.kgUnit;
      this.render(0);
    },
    show(on) { this.box.hidden = !on; },
    render(kg) {
      this.num.textContent = St.fmtKg(kg);
      this.eq.textContent = `≈ ${St.miles(kg)} ${D.equivalencies.miles.label}`;
    },
    set(kg, opts) {
      const instant = (opts && opts.instant) || RM;
      gsap.killTweensOf(this.val);
      if (instant) { this.val.kg = kg; this.render(kg); }
      else gsap.to(this.val, { kg, duration: 1.1, ease: "power2.out", onUpdate: () => this.render(this.val.kg) });
      if (!instant && Math.abs(kg - this.last) > 0.001 && this.box && !this.box.hidden) {
        gsap.fromTo(this.box, { scale: 1.06 }, { scale: 1, duration: 0.5, ease: "back.out(2)" });
      }
      this.last = kg;
      this.live.textContent = `${St.fmtKg(kg)} ${D.copy.ui.kgUnit}`;
    },
    last: 0
  };
  window.Carbon.counter = Counter;
})();
