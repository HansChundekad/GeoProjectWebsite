/* Presenter mode. ?demo=1 plays demoScript on its own; ?demo=1&manual=1 waits for the presenter
   (Right / Space next, Left back, R restart). The step indicator shows only in demo mode. */
(function () {
  "use strict";
  /* how long each step (or sub-step) stays up in automatic demo, in ms */
  const DWELL = { hero: 3200, pick: 3800, autoplay: 3000, results: 6500, fate: 5000, analogy: 3000, feedbacks: 4200, swap: 6000, closing: 0 };

  const Demo = {
    start(A) {
      if (!A.isDemo || A.manual) return;
      this.run(A);
    },
    restart(A) { this.stop(); this.start(A); },
    stop() { clearTimeout(this.t); },
    run(A) {
      this.stop();
      const tick = () => {
        const t = A.type();
        if (t === "closing") return;
        this.t = setTimeout(() => { A.next(); tick(); }, DWELL[t] || 3000);
      };
      tick();
    }
  };
  window.Carbon.demo = Demo;
})();
