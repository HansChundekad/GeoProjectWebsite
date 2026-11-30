/* Spencer: one jointed paper puppet. Poses are sets of joint angles; props are paper cut-outs.
   Angles in degrees, 0 = limb hanging straight down, positive = clockwise on screen. */
(function () {
  "use strict";
  const S = window.Carbon.stage;
  const { torn, blob, el, ANCHOR, RM } = S;

  const C = {
    skin: "#8d5524", skinDark: "#6f4019", hair: "#1d1a2f", hoodie: "#ff5d73", hoodieDark: "#e2435b",
    pack: "#ffd23f", jeans: "#26408b", jeansDark: "#1f3577", shoe: "#fffdf6", brad: "#d8a62b", ink: "#1d1a2f"
  };

  let seed = 300;
  const rect = (x, y, w, h, amp) => torn([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], { amp: amp == null ? 1.2 : amp, seed: seed++, step: 12 });
  const poly = (pts, amp) => torn(pts, { amp: amp == null ? 1.2 : amp, seed: seed++, step: 12 });
  /* Limb: rounded-end strip from the joint (0,0) down to (0,len). */
  const limb = (w, len) => {
    const r = w / 2, pts = [];
    for (let i = 0; i <= 6; i++) { const a = Math.PI + (i / 6) * Math.PI; pts.push([Math.cos(a) * r, Math.sin(a) * r * 0.9]); }
    for (let i = 0; i <= 6; i++) { const a = (i / 6) * Math.PI; pts.push([Math.cos(a) * r, len + Math.sin(a) * r * 0.9]); }
    return poly(pts, 0.9);
  };
  const brad = (x, y) => `<circle cx="${x}" cy="${y}" r="6.5" fill="${C.brad}" stroke="#9b7410" stroke-width="2"/><circle cx="${x - 1.8}" cy="${y - 1.8}" r="1.8" fill="#fff3c4"/>`;

  function leg(side) {
    const j = side < 0 ? "l" : "r";
    return `<g transform="translate(${side * 25} -215)"><g data-j="${j}Hip">
      <path d="${limb(46, 108)}" fill="${side < 0 ? C.jeans : C.jeansDark}"/>
      <g transform="translate(0 104)"><g data-j="${j}Kn">
        <path d="${limb(42, 92)}" fill="${side < 0 ? C.jeans : C.jeansDark}"/>
        <path d="${poly([[-22, 84], [22, 84], [40, 94], [42, 108], [-24, 108]].map(([x, y]) => [x * side, y]))}" fill="${C.shoe}"/>
        <path d="${poly([[-23, 98], [41, 98], [41, 104], [-23, 104]].map(([x, y]) => [x * side, y]), 0.5)}" fill="${C.pack}"/>
        ${brad(0, 0)}
      </g></g>
    </g></g>`;
  }

  function arm(side) {
    const j = side < 0 ? "l" : "r";
    return `<g transform="translate(${side * 64} -346)"><g data-j="${j}Sh">
      <path d="${limb(40, 92)}" fill="${C.hoodie}"/>
      <g transform="translate(0 88)"><g data-j="${j}El">
        <path d="${limb(36, 82)}" fill="${C.hoodie}"/>
        <path d="${rect(-19, 70, 38, 12, 0.8)}" fill="${C.hoodieDark}"/>
        <path d="${blob(0, 96, 19, 19, seed++, 1.2)}" fill="${C.skin}"/>
        ${brad(0, 0)}
      </g></g>
      ${brad(0, 2)}
    </g></g>`;
  }

  const FACES = {
    smile: `<circle cx="-21" cy="-64" r="7.5"/><circle cx="21" cy="-64" r="7.5"/><circle cx="-19" cy="-66" r="2.4" fill="#fff"/><circle cx="23" cy="-66" r="2.4" fill="#fff"/>
            <path d="M-24 -38 Q0 -14 24 -38 Z" fill="#fff" stroke="${C.ink}" stroke-width="5" stroke-linejoin="round"/>`,
    grin: `<path d="M-30 -64 q9 -10 18 0" fill="none" stroke="${C.ink}" stroke-width="6" stroke-linecap="round"/><path d="M12 -64 q9 -10 18 0" fill="none" stroke="${C.ink}" stroke-width="6" stroke-linecap="round"/>
            <path d="M-28 -40 Q0 -8 28 -40 Z" fill="#fff" stroke="${C.ink}" stroke-width="5" stroke-linejoin="round"/>`,
    chomp: `<path d="M-32 -70 q11 -12 22 -2" fill="none" stroke="${C.ink}" stroke-width="6" stroke-linecap="round"/><path d="M10 -72 q11 -10 22 2" fill="none" stroke="${C.ink}" stroke-width="6" stroke-linecap="round"/>
            <ellipse cx="0" cy="-26" rx="25" ry="23" fill="#5a1426" stroke="${C.ink}" stroke-width="5"/>
            <path d="M-18 -44 h36 v8 h-36 Z" fill="#fff"/><path d="M-14 -10 q14 -16 28 0 q-14 8 -28 0 Z" fill="#ff6f8a"/>`,
    oh: `<circle cx="-21" cy="-64" r="7.5"/><circle cx="21" cy="-64" r="7.5"/><circle cx="-19" cy="-66" r="2.4" fill="#fff"/><circle cx="23" cy="-66" r="2.4" fill="#fff"/>
          <ellipse cx="0" cy="-34" rx="9" ry="11" fill="${C.ink}"/>`,
    wince: `<path d="M-30 -60 l18 -6 M12 -66 l18 6" stroke="${C.ink}" stroke-width="6" stroke-linecap="round"/>
            <path d="M-22 -34 l7 -5 l7 5 l7 -5 l7 5 l7 -5" fill="none" stroke="${C.ink}" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"/>`,
    sleepy: `<path d="M-30 -62 q9 8 18 0 M12 -62 q9 8 18 0" fill="none" stroke="${C.ink}" stroke-width="6" stroke-linecap="round"/>
             <path d="M-12 -36 Q0 -28 12 -36" fill="none" stroke="${C.ink}" stroke-width="5" stroke-linecap="round"/>`
  };

  function head() {
    const curls = [[-46, -96, 22], [-24, -118, 24], [4, -124, 24], [32, -116, 23], [52, -94, 20], [-56, -70, 15], [58, -68, 14], [-36, -110, 16], [18, -128, 16]];
    return `<g transform="translate(0 -364)"><g data-j="neck">
      <path d="${rect(-15, -26, 30, 32, 0.8)}" fill="${C.skinDark}"/>
      <path d="${blob(-60, -58, 13, 15, seed++, 1)}" fill="${C.skinDark}"/>
      <path d="${blob(60, -58, 13, 15, seed++, 1)}" fill="${C.skinDark}"/>
      <path d="${blob(0, -62, 60, 62, seed++, 1.6)}" fill="${C.skin}"/>
      <g fill="${C.hair}">${curls.map(([x, y, r]) => `<path d="${blob(x, y, r, r, seed++, 1.5)}"/>`).join("")}</g>
      <circle cx="-36" cy="-40" r="9" fill="#ff8f8f" opacity=".55"/><circle cx="36" cy="-40" r="9" fill="#ff8f8f" opacity=".55"/>
      <g class="sp-face" fill="${C.ink}">${FACES.smile}</g>
    </g></g>`;
  }

  function body() {
    return `
      <path d="${rect(-88, -352, 176, 128, 1.4)}" fill="${C.pack}"/>
      ${leg(-1)}${leg(1)}
      <path d="${poly([[-76, -212], [-70, -336], [-44, -366], [44, -366], [70, -336], [76, -212]], 1.4)}" fill="${C.hoodie}"/>
      <path d="${rect(-46, -282, 92, 46, 1)}" fill="${C.hoodieDark}"/>
      <path d="${poly([[-38, -366], [0, -330], [38, -366], [24, -372], [0, -350], [-24, -372]], 1)}" fill="${C.hoodieDark}"/>
      <path d="M-12 -344 v40 M12 -344 v40" stroke="#fffdf6" stroke-width="5" stroke-linecap="round"/>
      <path d="${rect(-62, -364, 16, 108, 0.8)}" fill="${C.pack}"/><path d="${rect(46, -364, 16, 108, 0.8)}" fill="${C.pack}"/>
      ${arm(-1)}${head()}${arm(1)}`;
  }

  /* City street for the commute: a skyline over the hills, a sidewalk, and a road where the land was. */
  function cityMarkup() {
    const ink = C.ink, base = 784;
    const B = [[-20, 150, 300, "#7b6cf6"], [140, 120, 420, "#ff8fab"], [270, 170, 250, "#2ec4b6"], [450, 130, 470, "#ffb703"], [590, 160, 330, "#3a86ff"],
      [760, 120, 520, "#ff6b3d"], [890, 180, 280, "#8a63d2"], [1080, 140, 430, "#ff5d73"], [1230, 160, 300, "#1f9e8f"], [1400, 130, 500, "#ffb703"],
      [1540, 170, 360, "#7b6cf6"], [1720, 230, 440, "#3a86ff"]];
    const r = S.rng(77);
    const bldg = B.map(([x, w, h, c], i) => {
      const top = base - h;
      let win = "";
      for (let y = top + 34; y < base - 70; y += 62) for (let wx = x + 22; wx < x + w - 40; wx += 46)
        win += `<rect x="${wx}" y="${y}" width="26" height="34" rx="2" fill="${r() < 0.3 ? "#fff1a8" : "#1d1a2f"}" opacity="${r() < 0.3 ? 1 : 0.28}"/>`;
      const roof = i % 3 === 0 ? `<path d="${rect(x + w * 0.3, top - 34, w * 0.25, 34, 1)}" fill="${c}"/>` : i % 3 === 1 ? `<path d="${rect(x - 8, top - 14, w + 16, 16, 1)}" fill="${ink}" opacity=".55"/>` : "";
      return `<g>${roof}<path d="${rect(x, top, w, h, 1.6)}" fill="${c}"/>${win}<path d="${rect(x + w / 2 - 22, base - 64, 44, 64, 1)}" fill="${ink}" opacity=".55"/></g>`;
    }).join("");
    const lamps = [200, 620, 1040, 1460, 1860].map((x) => `<path d="${rect(x - 5, base - 190, 10, 190, 0.6)}" fill="${ink}"/><path d="${blob(x + 14, base - 192, 20, 11, x, 1.2)}" fill="#fff1a8" stroke="${ink}" stroke-width="4"/>`).join("");
    const dashes = Array.from({ length: 14 }, (_, i) => `<path d="${rect(-10 + i * 150, 872, 80, 12, 0.8)}" fill="#ffd23f"/>`).join("");
    return `${bldg}${lamps}
      <path d="${rect(-30, base - 6, 1990, 30, 1.6)}" fill="#cfc8b8"/>
      <path d="${rect(-30, base + 20, 1990, 10, 1)}" fill="#8a8698"/>
      <path d="${rect(-30, base + 30, 1990, 122, 1.6)}" fill="#3d3a52"/>
      ${dashes}`;
  }

  /* ---------- Props (anchor-local coordinates; ground at y = 0) ---------- */
  const P = {};
  function propDefs() {
    const ink = C.ink;
    return {
      bathroom: ["back", `
        <path d="${rect(-430, -760, 860, 770, 2)}" fill="#bfeaf2"/>
        <g stroke="#94d3e0" stroke-width="3">${[-370, -310, -250, -190, -130, -70, -10, 50, 110, 170, 230, 290, 350].map((x) => `<path d="M${x} -750 V0"/>`).join("")}${[-700, -640, -580, -520, -460, -400, -340, -280, -220, -160, -100, -40].map((y) => `<path d="M-428 ${y} H428"/>`).join("")}</g>
        <path d="${rect(-430, -300, 860, 26, 1)}" fill="#2ec4b6"/>
        <path d="${rect(-470, -780, 42, 790, 1.4)}" fill="#ff8fab"/><path d="${rect(428, -780, 42, 790, 1.4)}" fill="#ff8fab"/>
        <path d="${poly([[-500, -770], [0, -900], [500, -770], [500, -740], [-500, -740]], 2)}" fill="#ff5d73"/>
        <path d="${poly([[-470, -760], [470, -760], [470, -740], [-470, -740]], 1)}" fill="#e2435b"/>
        <g transform="translate(-330 -610)"><path d="${rect(-62, -72, 124, 144, 1.4)}" fill="#fffdf6"/><path d="${rect(-50, -60, 100, 120, 1)}" fill="#ffcca4"/>
          <path d="M0 -60 V60 M-50 0 H50" stroke="#fffdf6" stroke-width="8"/></g>
        <path d="${rect(-470, -20, 940, 30, 1.4)}" fill="#26408b"/>
        <path d="${rect(-460, -14, 920, 14, 0.8)}" fill="#3a86ff"/>
        <g transform="translate(330 -470)"><path d="${rect(-80, 0, 160, 16, 1)}" fill="#a8683f"/>
          <path d="${rect(-66, -78, 32, 78, 1)}" fill="#ff5d73"/><path d="${rect(-60, -94, 20, 18, 0.6)}" fill="${ink}"/>
          <path d="${rect(-24, -62, 30, 62, 1)}" fill="#7b6cf6"/><path d="${rect(-18, -76, 18, 16, 0.6)}" fill="#fffdf6"/>
          <path d="${blob(42, -22, 24, 22, seed++, 1.4)}" fill="#ffd23f"/><path d="${rect(28, -58, 10, 40, 0.5)}" fill="#3cc46b"/><path d="${rect(46, -66, 10, 48, 0.5)}" fill="#3a86ff"/></g>
        <g transform="translate(-345 -420)"><circle cx="0" cy="0" r="9" fill="#cfd3dc"/>
          <path d="${poly([[-46, 6], [46, 6], [52, 190], [-52, 190]], 1.6)}" fill="#ffd23f"/>
          <path d="${rect(-50, 120, 102, 16, 0.8)}" fill="#ff6b3d"/><path d="${rect(-50, 148, 102, 10, 0.8)}" fill="#ff6b3d"/></g>`],
      shower: ["back", `<path d="${poly([[44, -760], [64, -760], [64, -640], [20, -610], [10, -626], [44, -652]], 1)}" fill="#a29fb1"/>
        <path d="${poly([[-46, -612], [44, -628], [54, -596], [-40, -584]], 1)}" fill="#8a8698"/>`],
      water: ["front", `<g class="water" stroke="#bfe6ff" stroke-width="6" stroke-linecap="round" stroke-dasharray="26 22" opacity=".9">
        ${[-36, -14, 8, 30, 50].map((x, i) => `<path d="M${x} -585 L${x - 10 + i * 4} -150"/>`).join("")}</g>`],
      waterCold: ["front", `<g class="water" stroke="#7fc8ff" stroke-width="6" stroke-linecap="round" stroke-dasharray="18 26" opacity=".95">
        ${[-36, -14, 8, 30, 50].map((x, i) => `<path d="M${x} -585 L${x - 10 + i * 4} -150"/>`).join("")}</g>`],
      steam: ["front", `<g class="steam" fill="#ffffff" opacity=".85">${[[-120, -520, 30], [110, -560, 26], [-90, -640, 22], [140, -470, 22]].map(([x, y, r]) => `<path d="${blob(x, y, r, r * 0.8, seed++, 2)}"/>`).join("")}</g>`],
      shiver: ["front", `<g stroke="${ink}" stroke-width="5" stroke-linecap="round" fill="none"><path d="M-130 -420 q-12 10 0 20 q12 10 0 20"/><path d="M130 -420 q12 10 0 20 q-12 10 0 20"/></g>`],
      tub: ["front", `
        <path d="${poly([[-270, -196], [270, -196], [270, -172], [-270, -172]], 1)}" fill="#fffdf6" stroke="${ink}" stroke-width="5"/>
        <path d="${poly([[-256, -172], [256, -172], [244, -72], [212, -14], [-212, -14], [-244, -72]], 1.6)}" fill="#fffdf6" stroke="${ink}" stroke-width="5"/>
        <path d="${poly([[-244, -128], [244, -128], [238, -104], [-238, -104]], 0.8)}" fill="#7fc8ff"/>
        <path d="${blob(-176, -6, 20, 14, seed++, 1.2)}" fill="#ffd23f" stroke="${ink}" stroke-width="4"/><path d="${blob(176, -6, 20, 14, seed++, 1.2)}" fill="#ffd23f" stroke="${ink}" stroke-width="4"/>
        <g fill="#ffffff" stroke="#9fd6fb" stroke-width="3">${[[-232, -204, 30], [-186, -214, 34], [-134, -206, 28], [-86, -216, 32], [90, -214, 30], [138, -208, 34], [190, -214, 28], [234, -204, 26]].map(([x, y, r]) => `<path d="${blob(x, y, r, r * 0.72, seed++, 2)}"/>`).join("")}</g>
        <g transform="translate(-200 -236)"><path d="${blob(0, 0, 30, 20, seed++, 1.2)}" fill="#ffd23f" stroke="${ink}" stroke-width="4"/><path d="${blob(18, -24, 16, 15, seed++, 1)}" fill="#ffd23f" stroke="${ink}" stroke-width="4"/>
          <path d="M32 -24 l16 4 l-16 6 Z" fill="#ff6b3d" stroke="${ink}" stroke-width="3" stroke-linejoin="round"/><circle cx="22" cy="-28" r="3.5" fill="${ink}"/></g>`],
      toiletries: ["front", `
        <g transform="translate(-360 0)"><path d="${rect(-46, -150, 92, 150, 1.4)}" fill="#a8683f"/><path d="${rect(-46, -150, 92, 14, 0.8)}" fill="#c9733d"/>
          <path d="${rect(-34, -232, 34, 82, 1)}" fill="#2ec4b6"/><path d="${rect(-26, -252, 18, 20, 0.6)}" fill="${ink}"/><path d="M-17 -252 v-14 h-16" fill="none" stroke="${ink}" stroke-width="6" stroke-linecap="round"/>
          <path d="${rect(6, -190, 32, 40, 1)}" fill="#ff8fab"/><path d="M16 -190 l-10 -40 M26 -190 l8 -36" stroke="#3a86ff" stroke-width="6" stroke-linecap="round"/></g>
        <g transform="translate(360 0)"><path d="${poly([[-40, -10], [40, -10], [30, 0], [-30, 0]], 0.8)}" fill="#cfd3dc"/><path d="${blob(0, -22, 30, 14, seed++, 1.2)}" fill="#ff8fab"/></g>`],
      bubbles: ["front", `<g class="bubbles">${[[-170, -330, 20], [-120, -430, 14], [-215, -520, 24], [190, -330, 18], [150, -470, 26], [230, -600, 15], [-60, -640, 12], [-250, -380, 16], [270, -420, 12]].map(([x, y, r]) =>
        `<g transform="translate(${x} ${y})"><g class="bubble-dot"><circle r="${r}" fill="#dff4ff" fill-opacity=".45" stroke="#ffffff" stroke-width="4"/><path d="M${-r * 0.5} ${-r * 0.2} a${r * 0.55} ${r * 0.55} 0 0 1 ${r * 0.45} ${-r * 0.35}" fill="none" stroke="#ffffff" stroke-width="3.5" stroke-linecap="round"/></g></g>`).join("")}</g>`],
      car: ["front", `<g transform="translate(120 0)">
        <path d="${poly([[-470, -168], [-458, -236], [-440, -236], [-436, -170]], 0.8)}" fill="${ink}"/>
        <path d="${poly([[-520, -250], [-396, -250], [-392, -228], [-516, -226]], 0.8)}" fill="${ink}"/>
        <path fill-rule="evenodd" d="${poly([[-480, -44], [-492, -112], [-476, -170], [-300, -188], [-176, -206], [-96, -312], [172, -316], [336, -206], [482, -172], [526, -128], [522, -60], [490, -44]], 1.6)} ${poly([[-150, -208], [-86, -296], [-12, -296], [-12, -208]], 0.6)} ${poly([[8, -298], [162, -298], [292, -208], [8, -208]], 0.6)}" fill="#ff6b3d"/>
        <path d="${poly([[-470, -136], [80, -150], [500, -148], [508, -132], [80, -132], [-470, -118]], 0.8)}" fill="#ffd23f"/>
        <path d="${poly([[-440, -100], [-260, -100], [-200, -126], [380, -126], [420, -100], [500, -96], [496, -78], [-440, -78]], 0.8)}" fill="#ff8a5c"/>
        <path d="${rect(-470, -70, 980, 26, 1.2)}" fill="${ink}"/>
        <path d="${poly([[470, -168], [516, -142], [512, -126], [466, -146]], 0.6)}" fill="#fff3c4" stroke="${ink}" stroke-width="3"/>
        <path d="${rect(-494, -160, 18, 34, 0.6)}" fill="#ff3355" stroke="${ink}" stroke-width="3"/>
        <path d="M-8 -296 V-208" stroke="${ink}" stroke-width="6"/>
        ${[-300, 340].map((x) => `<g transform="translate(${x} -60)"><path d="${blob(0, 0, 66, 66, seed++, 1.6)}" fill="${ink}"/><circle r="40" fill="#cfd3dc"/>
          <path d="${[0, 72, 144, 216, 288].map((a) => `M0 0 L${(Math.cos(a * Math.PI / 180) * 36).toFixed(1)} ${(Math.sin(a * Math.PI / 180) * 36).toFixed(1)}`).join(" ")}" stroke="#8a8698" stroke-width="9" stroke-linecap="round"/>
          <path d="M-30 -18 a34 34 0 0 1 22 -24" fill="none" stroke="#ff3355" stroke-width="8" stroke-linecap="round"/><circle r="9" fill="${ink}"/></g>`).join("")}
        <path d="${rect(-518, -78, 32, 12, 0.5)}" fill="#8a8698"/><path d="${rect(-518, -60, 32, 12, 0.5)}" fill="#8a8698"/></g>`],
      city: ["back", `<g transform="translate(${-ANCHOR.x} ${-ANCHOR.y})">${cityMarkup()}</g>`],
      passenger: ["back", `<g transform="translate(40 150)">
        <path d="${poly([[-60, -200], [-54, -310], [-30, -332], [30, -332], [54, -310], [60, -200]], 1.2)}" fill="#2ec4b6"/>
        <path d="${blob(0, -386, 50, 54, seed++, 1.5)}" fill="#f1c27d"/>
        <path d="${blob(0, -424, 54, 28, seed++, 2)}" fill="#e09a2d"/>
        <circle cx="-17" cy="-386" r="6" fill="${ink}"/><circle cx="17" cy="-386" r="6" fill="${ink}"/>
        <path d="M-16 -362 Q0 -350 16 -362" fill="none" stroke="${ink}" stroke-width="4.5" stroke-linecap="round"/></g>`],
      bus: ["front", `<path fill-rule="evenodd" d="${poly([[-440, -40], [-440, -440], [-410, -480], [440, -480], [470, -440], [470, -40]], 1.8)} ${[-400, -240, -80, 90].map((x) => poly([[x, -410], [x + 140, -410], [x + 140, -280], [x, -280]], 0.6)).join(" ")} ${poly([[290, -410], [430, -410], [430, -260], [290, -260]], 0.6)}" fill="#ffcf1a"/>
        <path d="${rect(-440, -230, 910, 26, 1)}" fill="#ff5d73"/>
        <path d="${rect(300, -250, 120, 200, 1)}" fill="none" stroke="${ink}" stroke-width="5"/>
        <path d="${blob(-300, -42, 56, 56, seed++, 2)}" fill="${ink}"/><path d="${blob(-300, -42, 22, 22, seed++, 1)}" fill="#cfd3dc"/>
        <path d="${blob(330, -42, 56, 56, seed++, 2)}" fill="${ink}"/><path d="${blob(330, -42, 22, 22, seed++, 1)}" fill="#cfd3dc"/>
        <path d="${rect(-466, -72, 30, 16, 0.6)}" fill="#8a8698"/>`],
      busPeople: ["back", [[-330, "#3a86ff", "#c68642", "#1d1a2f"], [-170, "#3cc46b", "#f1c27d", "#7a3b12"], [160, "#ff6b3d", "#e0ac69", "#1d1a2f"]].map(([x, top, sk, hr]) =>
        `<path d="${poly([[x - 52, -280], [x - 46, -318], [x + 46, -318], [x + 52, -280]], 1)}" fill="${top}"/>
         <path d="${blob(x, -358, 38, 40, seed++, 1.2)}" fill="${sk}"/><path d="${blob(x, -388, 40, 20, seed++, 1.6)}" fill="${hr}"/>`).join("")],
      bike: ["back", `<g fill="none" stroke="${ink}" stroke-width="13"><circle cx="-160" cy="-78" r="76"/><circle cx="180" cy="-78" r="76"/></g>
        <circle cx="-160" cy="-78" r="10" fill="${ink}"/><circle cx="180" cy="-78" r="10" fill="${ink}"/>
        <path d="M-160 -78 L-30 -210 L0 -96 Z M0 -96 L150 -220 L-30 -210 M150 -220 L180 -78" fill="none" stroke="#2ec4b6" stroke-width="16" stroke-linejoin="round" stroke-linecap="round"/>
        <path d="${rect(-72, -232, 80, 18, 1)}" fill="${ink}"/><path d="M140 -232 l40 -24" stroke="${ink}" stroke-width="12" stroke-linecap="round"/>
        <circle cx="0" cy="-96" r="16" fill="#ffd23f" stroke="${ink}" stroke-width="5"/>`],
      speed: ["front", `<g stroke="#fffdf6" stroke-width="7" stroke-linecap="round" opacity=".9"><path d="M-340 -300 h-90"/><path d="M-320 -230 h-130"/><path d="M-350 -160 h-70"/></g>`],
      table: ["front", `<path d="${rect(-270, -258, 540, 30, 1.6)}" fill="#c9733d"/><path d="${rect(-250, -232, 500, 232, 1.6)}" fill="#2ec4b6"/>
        <path d="${rect(-250, -232, 500, 24, 1)}" fill="#22a99c"/>`],
      plate: ["front", `<path d="${blob(0, -266, 104, 18, seed++, 1.4)}" fill="#fffdf6"/>`],
      burger: ["front", `<g transform="translate(0 -276)"><path d="${poly([[-56, 0], [56, 0], [52, -14], [-52, -14]], 1)}" fill="#e8a54b"/>
        <path d="${poly([[-62, -14], [62, -14], [58, -36], [-58, -36]], 1.2)}" fill="#6b3a1f"/>
        <path d="${poly([[-64, -36], [-40, -44], [-16, -36], [10, -46], [34, -36], [64, -40], [60, -48], [-60, -48]], 1)}" fill="#3cc46b"/>
        <path d="${poly([[-50, -48], [50, -48], [44, -74], [0, -90], [-44, -74]], 1.4)}" fill="#f0b45c"/>
        <g fill="#fffdf6"><ellipse cx="-18" cy="-70" rx="5" ry="3"/><ellipse cx="8" cy="-78" rx="5" ry="3"/><ellipse cx="26" cy="-66" rx="5" ry="3"/></g></g>`],
      sandwich: ["front", `<g transform="translate(0 -276)"><path d="${rect(-66, -14, 132, 14, 1)}" fill="#f3d39b"/>
        <path d="${poly([[-70, -14], [70, -14], [62, -40], [-62, -40]], 2)}" fill="#e39a35"/>
        <path d="${poly([[-72, -40], [72, -40], [64, -48], [-64, -48]], 1)}" fill="#3cc46b"/>
        <path d="${rect(-66, -66, 132, 18, 1)}" fill="#f3d39b"/></g>`],
      bowl: ["front", `<g transform="translate(0 -270)"><path d="${poly([[-78, -34], [78, -34], [56, 6], [-56, 6]], 1.2)}" fill="#3a86ff"/>
        <g fill="#5fd068">${[-50, -30, -10, 10, 30, 50, -40, 0, 40].map((x, i) => `<circle cx="${x}" cy="${-40 - (i > 5 ? 10 : 0)}" r="9"/>`).join("")}</g>
        <g fill="#9b4f2a">${[-22, 20, 44].map((x) => `<ellipse cx="${x}" cy="-50" rx="10" ry="7"/>`).join("")}</g></g>`],
      burgerStand: ["back", `
        ${[-600, 600].map((x, i) => `<g transform="translate(${x} 0)"><path d="${poly([[-12, 0], [-6, -300], [4, -520], [18, -520], [14, -300], [12, 0]], 1.2)}" fill="#a8683f"/>
          <g fill="${i ? "#2fa85a" : "#3cc46b"}">${[[-90, -540, -20], [90, -540, 20], [-70, -580, -50], [70, -585, 50], [0, -600, 0]].map(([fx, fy, r]) => `<path transform="rotate(${r} ${fx / 2} ${fy})" d="${blob(fx, fy, 80, 20, seed++, 3)}"/>`).join("")}</g></g>`).join("")}
        <path d="${rect(-470, -640, 940, 650, 2)}" fill="#fffdf6"/>
        <path d="${rect(-470, -640, 940, 70, 1.4)}" fill="#e2232a"/>
        <g>${Array.from({ length: 12 }, (_, i) => `<path d="${poly([[-490 + i * 82, -570], [-408 + i * 82, -570], [-408 + i * 82, -500], [-449 + i * 82, -478], [-490 + i * 82, -500]], 1)}" fill="${i % 2 ? "#fffdf6" : "#e2232a"}" stroke="${ink}" stroke-width="3"/>`).join("")}</g>
        <path d="${rect(-470, -60, 940, 60, 1.4)}" fill="#e2232a"/>
        <g>${Array.from({ length: 23 }, (_, i) => `<path d="${rect(-470 + i * 41, -60, 20, 60, 0.6)}" fill="#fffdf6"/>`).join("")}</g>
        <path d="${rect(-430, -440, 170, 160, 1.2)}" fill="#9fd6fb" stroke="${ink}" stroke-width="5"/><path d="${rect(260, -440, 170, 160, 1.2)}" fill="#9fd6fb" stroke="${ink}" stroke-width="5"/>
        <g transform="translate(0 -700)"><path d="${rect(-8, 0, 16, 60, 0.6)}" fill="${ink}"/>
          <path d="${poly([[-110, -10], [110, -10], [104, -36], [-104, -36]], 1)}" fill="#e8a54b" stroke="${ink}" stroke-width="5"/>
          <path d="${poly([[-118, -36], [118, -36], [112, -56], [-112, -56]], 1)}" fill="#6b3a1f" stroke="${ink}" stroke-width="5"/>
          <path d="${poly([[-120, -56], [120, -56], [116, -66], [-116, -66]], 1)}" fill="#3cc46b"/>
          <path d="${poly([[-100, -66], [100, -66], [86, -104], [0, -126], [-86, -104]], 1.6)}" fill="#f0b45c" stroke="${ink}" stroke-width="5"/></g>`],
      burgerSides: ["front", `
        <path d="${rect(-250, -268, 500, 12, 1)}" fill="#e2232a"/>
        <g transform="translate(-180 -268)"><g fill="#ffd23f" stroke="#d9a400" stroke-width="2">${[-26, -14, -2, 10, 22].map((x, i) => `<path d="${rect(x, -76 + (i % 2) * 10, 10, 60, 0.4)}"/>`).join("")}</g>
          <path d="${poly([[-38, -40], [38, -40], [30, 0], [-30, 0]], 1)}" fill="#e2232a" stroke="${ink}" stroke-width="4"/><path d="${rect(-20, -28, 40, 8, 0.4)}" fill="#fffdf6"/></g>
        <g transform="translate(190 -268)"><path d="${poly([[-32, -110], [32, -110], [26, 0], [-26, 0]], 1)}" fill="#fffdf6" stroke="${ink}" stroke-width="4"/>
          <path d="${poly([[-30, -84], [30, -84], [29, -70], [-29, -70]], 0.5)}" fill="#e2232a"/><path d="${poly([[-28, -56], [28, -56], [27, -44], [-27, -44]], 0.5)}" fill="#ffd23f"/>
          <path d="M8 -110 l14 -50" stroke="#e2232a" stroke-width="7" stroke-linecap="round"/></g>`],
      chickenShack: ["back", `
        <path d="${rect(-470, -640, 940, 650, 2)}" fill="#2b2840"/>
        <path d="${rect(-470, -640, 940, 40, 1.2)}" fill="#e2232a"/>
        <path d="M-470 -560 Q-235 -500 0 -560 T470 -560" fill="none" stroke="${ink}" stroke-width="4"/>
        <g>${Array.from({ length: 13 }, (_, i) => { const x = -450 + i * 75, y = -560 + Math.sin((i / 12) * Math.PI * 2) * -30 * (i % 2 ? 1 : 1); return `<circle cx="${x}" cy="${y + 14}" r="11" fill="${i % 3 === 0 ? "#ff6b3d" : "#ffd23f"}"/>`; }).join("")}</g>
        <g>${Array.from({ length: 10 }, (_, i) => `<path d="${poly([[-470 + i * 94, 0], [-450 + i * 94, -90 - (i % 3) * 30], [-424 + i * 94, -40], [-400 + i * 94, -130 + (i % 2) * 30], [-376 + i * 94, 0]], 3)}" fill="${i % 2 ? "#ff6b3d" : "#e2232a"}"/>`).join("")}
          ${Array.from({ length: 10 }, (_, i) => `<path d="${poly([[-452 + i * 94, 0], [-430 + i * 94, -56], [-404 + i * 94, -20], [-394 + i * 94, 0]], 2)}" fill="#ffd23f"/>`).join("")}</g>
        <g transform="translate(-330 -400)"><path d="${rect(-110, -90, 220, 190, 1.4)}" fill="#fffdf6" stroke="${ink}" stroke-width="5"/>
          ${[0, 1, 2, 3, 4].map((i) => `<g transform="translate(${-80 + i * 40} ${-60 + i * 30})"><path d="${blob(0, 0, 13, 22, seed++, 1)}" fill="${["#3cc46b", "#ffd23f", "#ff9f1c", "#ff6b3d", "#c1121f"][i]}" transform="rotate(30)"/><path d="M-4 -20 l6 -10" stroke="#2fa85a" stroke-width="5" stroke-linecap="round"/></g>`).join("")}</g>
        <g transform="translate(330 -400)"><path d="${rect(-110, -90, 220, 190, 1.4)}" fill="#e2232a" stroke="${ink}" stroke-width="5"/>
          <path d="${blob(0, 4, 60, 60, seed++, 3)}" fill="#ffd23f"/><path d="${blob(0, 16, 36, 36, seed++, 3)}" fill="#ff6b3d"/></g>
        <g transform="translate(0 -700)"><path d="${rect(-8, 0, 16, 60, 0.6)}" fill="#fffdf6"/>
          <path d="${poly([[-150, -40], [-60, -80], [60, -86], [140, -60], [160, -30], [120, -10], [0, -6], [-110, -14]], 3)}" fill="#e2232a" stroke="${ink}" stroke-width="6"/>
          <path d="${poly([[140, -60], [180, -96], [196, -86], [162, -44]], 1.5)}" fill="#2fa85a" stroke="${ink}" stroke-width="5"/>
          <path d="M-90 -54 q60 -20 140 -12" fill="none" stroke="#ff8f8f" stroke-width="8" stroke-linecap="round"/></g>`],
      hotSandwich: ["front", `<g transform="translate(0 -276)">
        <path d="${poly([[-64, 0], [64, 0], [60, -14], [-60, -14]], 1)}" fill="#f3d39b"/>
        <path d="${poly([[-84, -14], [-60, -30], [-20, -24], [20, -34], [70, -26], [92, -12], [60, -8], [0, -12], [-50, -6]], 3)}" fill="#d9481c"/>
        <g fill="#c1121f">${[-60, -30, 4, 36, 66].map((x) => `<circle cx="${x}" cy="-20" r="3"/>`).join("")}</g>
        <path d="${blob(0, -38, 66, 9, seed++, 2)}" fill="#fffdf6"/>
        <g fill="#7cc46b" stroke="#2fa85a" stroke-width="2">${[-40, -10, 22].map((x) => `<ellipse cx="${x}" cy="-48" rx="14" ry="5"/>`).join("")}</g>
        <path d="${poly([[-62, -50], [62, -50], [52, -80], [0, -94], [-52, -80]], 1.4)}" fill="#e8a54b"/></g>`],
      chickenSides: ["front", `
        <path d="${rect(-250, -268, 500, 12, 1)}" fill="${ink}"/>
        <g transform="translate(-185 -268)"><path d="${poly([[-46, -36], [46, -36], [36, 0], [-36, 0]], 1)}" fill="${ink}"/>
          <path d="${rect(-46, -42, 92, 10, 0.5)}" fill="#fffdf6"/><g fill="#e2232a">${[-38, -18, 2, 22].map((x) => `<rect x="${x}" y="-42" width="10" height="10"/>`).join("")}</g>
          <g fill="#ffd23f" stroke="#d9a400" stroke-width="2">${[-28, -12, 4, 20].map((x, i) => `<path d="${rect(x, -84 + (i % 2) * 8, 10, 44, 0.4)}"/>`).join("")}</g></g>
        <g transform="translate(190 -268)"><path d="${poly([[-30, -40], [30, -40], [26, 0], [-26, 0]], 1)}" fill="#fffdf6" stroke="${ink}" stroke-width="4"/>
          <g fill="#7cc46b" stroke="#2fa85a" stroke-width="3">${[-14, 2, 16].map((x, i) => `<circle cx="${x}" cy="${-46 - (i % 2) * 6}" r="11"/>`).join("")}</g>
          <path d="${blob(48, -22, 14, 20, seed++, 2)}" fill="#c1121f" transform="rotate(20 48 -22)"/></g>`],
      gameRoom: ["back", `
        <path d="${rect(-500, -720, 1300, 730, 2)}" fill="#2a1b4e"/>
        <path d="${rect(-500, -720, 1300, 18, 1)}" fill="#ff4fd8"/><path d="${rect(-500, -40, 1300, 40, 1)}" fill="#1a1036"/>
        <path d="${rect(-500, -48, 1300, 8, 0.6)}" fill="#22e3ff"/>
        <g transform="translate(-330 -560)" fill="none" stroke-linecap="round" stroke-linejoin="round">
          <path d="M0 80 q8 -60 -6 -120" stroke="#22e3ff" stroke-width="9"/>
          <path d="M-6 -40 q-50 -16 -80 14 M-6 -40 q46 -22 82 6 M-6 -40 q-30 -40 -70 -40 M-6 -40 q26 -44 66 -42" stroke="#3cff9b" stroke-width="9"/>
          <path d="M-90 80 h190" stroke="#ff4fd8" stroke-width="9"/></g>
        <g transform="translate(610 -150)">
          <path d="${rect(-200, 0, 400, 150, 1.4)}" fill="#1a1036"/><path d="${rect(-200, 0, 400, 12, 0.8)}" fill="#ff4fd8"/>
          <g transform="translate(120 -40)"><path d="${rect(-30, -84, 60, 124, 1)}" fill="#fffdf6" stroke="${ink}" stroke-width="4"/><path d="${rect(-6, -76, 12, 108, 0.4)}" fill="#22e3ff"/></g>
          <path d="${rect(-20, -30, 40, 30, 0.8)}" fill="#14122a"/>
          <path d="${rect(-250, -330, 400, 300, 1.6)}" fill="#14122a"/>
          <g transform="translate(-50 -180)">
            <path d="${rect(-184, -136, 368, 74, 0.4)}" fill="#7b2ff7"/><path d="${rect(-184, -62, 368, 40, 0.4)}" fill="#ff4fd8"/><path d="${rect(-184, -22, 368, 34, 0.4)}" fill="#ff8a3d"/>
            <path d="M-64 12 A64 64 0 0 1 64 12 Z" fill="#ffd23f"/>
            <g fill="#ff8a3d">${[-40, -26, -12].map((y) => `<rect x="-70" y="${y}" width="140" height="5"/>`).join("")}</g>
            <path d="${rect(-184, 12, 368, 66, 0.4)}" fill="#11b5c9"/>
            <g stroke="#7fe9ff" stroke-width="4" stroke-linecap="round">${[[-150, 30], [-40, 44], [80, 34], [130, 60], [-110, 62]].map(([x, y]) => `<path d="M${x} ${y} h34"/>`).join("")}</g>
            ${[[-150, 1], [150, -1]].map(([x, d]) => `<g fill="#1a1036"><path d="M${x} 20 q${-6 * d} -60 ${4 * d} -110 l8 0 q${-8 * d} 50 ${-2 * d} 110 Z"/>
              <path d="M${x + 4 * d} -90 q-40 -2 -56 22 q30 -12 56 -14 q-8 -30 -40 -40 q34 6 44 32 q22 -30 52 -28 q-30 12 -46 30 q40 -8 58 18 q-30 -10 -66 -16 Z"/></g>`).join("")}
            <g transform="translate(20 56)"><path d="${poly([[-70, 0], [-66, -16], [-30, -22], [-12, -36], [30, -36], [50, -20], [74, -14], [76, 0]], 0.8)}" fill="#ff4fd8"/>
              <circle cx="-42" cy="2" r="11" fill="#1a1036"/><circle cx="48" cy="2" r="11" fill="#1a1036"/></g>
          </g>
          <path d="${rect(-250, -330, 400, 300, 1.6)}" fill="none" stroke="#22e3ff" stroke-width="6"/>
        </g>`],
      steak: ["front", `<g transform="translate(0 -276)"><path d="${blob(0, -16, 64, 24, seed++, 3)}" fill="#8c3b22"/><path d="${blob(-20, -18, 16, 8, seed++, 1.5)}" fill="#f3d0c0"/></g>`],
      drumstick: ["front", `<g transform="translate(-6 -338) rotate(-14)"><path d="${blob(-14, -20, 46, 28, seed++, 2.5)}" fill="#d9822b"/><path d="${rect(28, -26, 44, 12, 0.6)}" fill="#fffdf6"/><circle cx="76" cy="-26" r="10" fill="#fffdf6"/><circle cx="76" cy="-14" r="10" fill="#fffdf6"/></g>`],
      desk: ["front", `<path d="${rect(-340, -262, 680, 30, 1.6)}" fill="#a8683f"/><path d="${rect(-320, -236, 640, 150, 1.6)}" fill="#6b4430"/>
        <path d="${rect(-310, -90, 26, 90, 1)}" fill="#6b4430"/><path d="${rect(284, -90, 26, 90, 1)}" fill="#6b4430"/>`],
      laptop: ["front", `<g transform="translate(150 -262)"><path d="${poly([[-80, 0], [80, 0], [70, -12], [-70, -12]], 0.8)}" fill="#cfd3dc"/>
        <path d="${poly([[-66, -12], [66, -12], [74, -112], [-74, -112]], 1)}" fill="#e3e6ec"/>
        <path d="${blob(0, -62, 16, 16, seed++, 1.5)}" fill="#ffd23f"/><path d="${rect(24, -100, 30, 18, 0.8)}" fill="#ff5d73"/></g>`],
      monitor: ["front", `<g transform="translate(200 -262)"><path d="${rect(-14, -60, 28, 60, 0.8)}" fill="#2b2840"/><path d="${rect(-56, -8, 112, 10, 0.8)}" fill="#2b2840"/>
        <path d="${rect(-120, -230, 240, 172, 1.4)}" fill="#2b2840"/><path d="${rect(-106, -216, 212, 144, 1)}" fill="#1b2f6b"/>
        <g stroke-width="9" stroke-linecap="round"><path d="M-86 -192 h70" stroke="#ff5d73"/><path d="M-70 -170 h110" stroke="#ffd23f"/><path d="M-70 -148 h60" stroke="#2ec4b6"/><path d="M-86 -126 h120" stroke="#9fd6fb"/></g></g>`],
      tower: ["front", `<g transform="translate(410 0)"><path d="${rect(-50, -230, 100, 230, 1.4)}" fill="#3d3a52"/><circle cx="0" cy="-196" r="8" fill="#9fd6fb"/></g>`],
      rgb: ["front", `<g transform="translate(410 0)"><path d="${rect(-50, -230, 100, 230, 1.4)}" fill="#1d1a2f"/>
        <path d="${rect(-40, -200, 10, 170, 0.5)}" fill="#ff5d73"/><path d="${rect(-24, -200, 10, 170, 0.5)}" fill="#ffd23f"/><path d="${rect(-8, -200, 10, 170, 0.5)}" fill="#2ec4b6"/><circle cx="26" cy="-180" r="16" fill="none" stroke="#ff6b3d" stroke-width="6"/></g>`],
      heater: ["front", `<g transform="translate(-420 0)"><path d="${rect(-62, -170, 124, 170, 1.4)}" fill="#cfd3dc"/>
        <g class="coils" stroke="#ff6b3d" stroke-width="10" stroke-linecap="round"><path d="M-40 -140 h80"/><path d="M-40 -110 h80"/><path d="M-40 -80 h80"/><path d="M-40 -50 h80"/></g></g>`],
      couchBack: ["back", `<path d="${rect(-320, -430, 640, 250, 2)}" fill="#3a86ff"/>`],
      couchFront: ["front", `<path d="${rect(-330, -200, 660, 150, 2)}" fill="#2a6fe0"/><path d="${rect(-370, -300, 80, 250, 2)}" fill="#3a86ff"/><path d="${rect(290, -300, 80, 250, 2)}" fill="#3a86ff"/>
        <path d="${rect(-300, -50, 22, 50, 1)}" fill="${ink}"/><path d="${rect(278, -50, 22, 50, 1)}" fill="${ink}"/>`],
      controller: ["front", `<g transform="translate(0 -250)"><path d="${poly([[-44, -10], [44, -10], [56, 18], [30, 22], [0, 10], [-30, 22], [-56, 18]], 1)}" fill="#ff4fd8" stroke="${ink}" stroke-width="4"/><circle cx="24" cy="2" r="5" fill="#22e3ff"/><circle cx="-24" cy="2" r="5" fill="#3cff9b"/></g>`],
      tvBack: ["front", `<g transform="translate(-180 60)"><path d="${rect(-170, -160, 340, 140, 1.6)}" fill="#14122a"/><path d="${rect(-20, -20, 40, 20, 1)}" fill="#14122a"/>
        <path d="${blob(0, -180, 230, 34, seed++, 4)}" fill="#9fd6fb" opacity=".35"/></g>
        <g transform="translate(130 50)"><path d="${rect(-60, -50, 120, 50, 1.2)}" fill="#fffdf6"/><path d="${rect(-40, -30, 50, 6, 0.4)}" fill="#3a86ff"/></g>`],
      bed: ["back", `<path d="${rect(-370, -320, 40, 320, 1.4)}" fill="#a8683f"/><path d="${rect(-350, -150, 720, 50, 1.6)}" fill="#fffdf6"/><path d="${rect(-350, -100, 720, 60, 1.6)}" fill="#a8683f"/>
        <path d="${blob(-260, -175, 80, 34, seed++, 2)}" fill="#fff3c4"/>`],
      blanket: ["front", `<path d="${poly([[-150, -210], [370, -190], [380, -96], [-160, -100]], 2.4)}" fill="#2ec4b6"/>
        <g fill="#ffd23f">${[-100, 0, 100, 200, 300].map((x) => `<path d="${blob(x, -150, 12, 12, seed++, 1.4)}"/>`).join("")}</g>`],
      bedLaptop: ["front", `<g transform="translate(-20 -200)"><path d="${poly([[-70, 0], [70, 0], [60, -10], [-60, -10]], 0.8)}" fill="#cfd3dc"/><path d="${poly([[-56, -10], [56, -10], [72, -100], [-40, -104]], 1)}" fill="#e3e6ec"/><path d="${blob(8, -56, 14, 14, seed++, 1.4)}" fill="#ffd23f"/></g>`]
    };
  }

  /* Which pose and props each choice gets. src: where the puffs start (stage coords). */
  const plant = () => S.plantMouth;
  const at = (x, y) => () => ({ x: ANCHOR.x + x, y: ANCHOR.y + y });
  const CHOICE = {
    shower: {
      long: { pose: "scrub", props: ["bathroom", "shower", "water", "steam", "tub", "toiletries", "bubbles"], src: at(0, -560) },
      short: { pose: "scrub", props: ["bathroom", "shower", "water", "steam", "tub", "toiletries", "bubbles"], src: at(0, -560) },
      cold: { pose: "shiver", props: ["bathroom", "shower", "waterCold", "shiver", "tub", "toiletries", "bubbles"], src: at(0, -560) }
    },
    commute: {
      drive: { pose: "drive", props: ["city", "car"], src: at(-400, -66) },
      carpool: { pose: "drive", props: ["city", "passenger", "car"], src: at(-400, -66) },
      bus: { pose: "bus", props: ["city", "busPeople", "bus"], src: at(-470, -66) },
      bike: { pose: "bike", props: ["city", "bike", "speed"], src: at(0, -300) }
    },
    lunch: {
      beef: { pose: "eat", props: ["burgerStand", "table", "burgerSides", "plate", "burger"], src: at(0, -330) },
      chicken: { pose: "eat", props: ["chickenShack", "table", "chickenSides", "plate", "hotSandwich"], src: at(0, -330) },
      plant: { pose: "eat", props: ["table", "plate", "bowl"], src: at(0, -330) }
    },
    study: {
      heaterPC: { pose: "type", props: ["desk", "monitor", "rgb", "heater"], src: plant },
      desktop: { pose: "type", props: ["desk", "monitor", "tower"], src: plant },
      laptop: { pose: "type", props: ["desk", "laptop"], src: plant }
    },
    dinner: {
      beef: { pose: "eat", props: ["table", "plate", "steak"], src: at(0, -330) },
      chicken: { pose: "eat", props: ["table", "plate", "drumstick"], src: at(0, -330) },
      plant: { pose: "eat", props: ["table", "plate", "bowl"], src: at(0, -330) }
    },
    night: {
      tvgame: { pose: "game", props: ["gameRoom", "couchBack", "couchFront", "controller"], src: plant },
      laptop1: { pose: "lie", props: ["bed", "blanket", "bedLaptop"], src: plant }
    }
  };

  const POSES = {
    stand: { lSh: 8, lEl: -6, rSh: -8, rEl: 6, face: "smile" },
    wave: { lSh: 10, lEl: -8, rSh: -148, rEl: -22, face: "grin", loop: "wave" },
    point: { lSh: 12, lEl: -10, rSh: -160, rEl: -8, face: "oh" },
    cheer: { lSh: 150, lEl: 20, rSh: -150, rEl: -20, face: "grin", loop: "bounce" },
    scrub: { lSh: 148, lEl: 62, rSh: -148, rEl: -62, face: "smile", loop: "scrub" },
    shiver: { lSh: -22, lEl: -96, rSh: 22, rEl: 96, face: "wince", loop: "shiver" },
    drive: { lSh: -20, lEl: -70, rSh: 20, rEl: 70, face: "grin", dx: 205, dy: 190, loop: "bob", noLegs: true },
    bus: { lSh: 6, lEl: -6, rSh: -6, rEl: 6, face: "smile", dx: 10, dy: 74, loop: "bob", noLegs: true },
    bike: { lSh: -48, lEl: -36, rSh: -64, rEl: -16, lHip: -40, lKn: 70, rHip: 10, rKn: 40, face: "grin", dy: 14, loop: "pedal" },
    eat: { lSh: -30, lEl: -104, rSh: 30, rEl: 104, face: "chomp", dy: 10, loop: "chew", noLegs: true },
    type: { lSh: -14, lEl: -78, rSh: 14, rEl: 78, face: "smile", dy: 100, loop: "type", noLegs: true },
    game: { lSh: -26, lEl: -118, rSh: 26, rEl: 118, face: "grin", dy: 130, loop: "type", noLegs: true },
    lie: { lSh: 4, lEl: 0, rSh: -4, rEl: 0, face: "smile", rot: 90, dx: 220, dy: -150 }
  };
  const JOINTS = ["neck", "lSh", "lEl", "rSh", "rEl", "lHip", "lKn", "rHip", "rKn"];

  const Spencer = {
    ang: { neck: 0, lSh: 0, lEl: 0, rSh: 0, rEl: 0, lHip: 0, lKn: 0, rHip: 0, rKn: 0, dx: 0, dy: 0, rot: 0 },
    current: null,

    build() {
      const L = S.layers;
      this.root = el("g", { transform: `translate(${ANCHOR.x} ${ANCHOR.y})`, filter: "url(#lift)", class: "spencer" }, L.spencer);
      this.body = el("g", {}, this.root);
      this.body.innerHTML = body();
      this.j = {};
      JOINTS.forEach((n) => { this.j[n] = this.body.querySelector(`[data-j="${n}"]`); });
      this.face = this.body.querySelector(".sp-face");
      this.legs = [this.j.lHip.parentNode, this.j.rHip.parentNode];
      const defs = propDefs();
      const back = el("g", { transform: `translate(${ANCHOR.x} ${ANCHOR.y})`, filter: "url(#paper)" }, L.propsBack);
      const front = el("g", { transform: `translate(${ANCHOR.x} ${ANCHOR.y})`, filter: "url(#paper)" }, L.propsFront);
      Object.entries(defs).forEach(([k, [side, markup]]) => {
        const g = el("g", { "data-prop": k, opacity: 0, visibility: "hidden" }, side === "back" ? back : front);
        g.innerHTML = markup;
        P[k] = g;
      });
      this.apply();
      this.setPose("wave", { instant: true });
    },

    apply() {
      const a = this.ang;
      JOINTS.forEach((n) => this.j[n] && this.j[n].setAttribute("transform", `rotate(${a[n].toFixed(2)})`));
      this.body.setAttribute("transform", `translate(${a.dx.toFixed(1)} ${a.dy.toFixed(1)}) rotate(${a.rot.toFixed(2)})`);
    },

    setFace(name) { this.face.innerHTML = FACES[name] || FACES.smile; },

    setProps(list) {
      const on = new Set(list || []);
      Object.entries(P).forEach(([k, g]) => {
        gsap.to(g, { autoAlpha: on.has(k) ? 1 : 0, duration: RM ? 0 : on.has(k) ? 0.45 : 0.25, ease: "power2.out" });
      });
      if (!RM && on.size) {
        list.forEach((k) => { if (P[k]._shown !== true) gsap.fromTo(P[k], { y: 40 }, { y: 0, duration: 0.6, ease: "back.out(1.5)" }); });
      }
      Object.entries(P).forEach(([k, g]) => { g._shown = on.has(k); });
    },

    setPose(name, opts) {
      const o = opts || {};
      const pose = POSES[name] || POSES.stand;
      this.current = name;
      if (this.loop) { this.loop.kill(); this.loop = null; }
      gsap.killTweensOf(this.ang);
      const target = { dx: 0, dy: 0, rot: 0 };
      JOINTS.forEach((n) => { target[n] = pose[n] || 0; });
      ["dx", "dy", "rot"].forEach((k) => { if (pose[k] != null) target[k] = pose[k]; });
      this.setFace(pose.face);
      this.legs.forEach((l) => { l.style.visibility = pose.noLegs ? "hidden" : ""; });
      const instant = o.instant || RM;
      gsap.to(this.ang, Object.assign({}, target, {
        duration: instant ? 0 : 0.7, ease: "back.out(1.4)", onUpdate: () => this.apply(),
        onComplete: () => { this.apply(); if (!RM && pose.loop) this.startLoop(pose.loop); }
      }));
      if (instant) this.apply();
      if (!o.keepProps) this.setProps(o.props || []);
    },

    startLoop(kind) {
      const a = this.ang, up = () => this.apply();
      const tl = gsap.timeline({ repeat: -1, yoyo: true, onUpdate: up, defaults: { ease: "sine.inOut" } });
      if (kind === "wave") tl.to(a, { rEl: a.rEl - 38, duration: 0.42 });
      else if (kind === "scrub") tl.to(a, { lEl: a.lEl + 18, rEl: a.rEl - 18, neck: 4, duration: 0.3 });
      else if (kind === "shiver") tl.to(a, { dx: 5, duration: 0.06 });
      else if (kind === "bob") tl.to(a, { dy: a.dy - 6, duration: 0.35 });
      else if (kind === "pedal") tl.to(a, { lHip: 10, lKn: 40, rHip: -40, rKn: 70, duration: 0.38 });
      else if (kind === "chew") tl.to(a, { lEl: a.lEl - 14, rEl: a.rEl + 14, neck: -3, dy: a.dy + 8, duration: 0.5 });
      else if (kind === "type") tl.to(a, { lEl: a.lEl - 8, rEl: a.rEl + 8, duration: 0.18 });
      else if (kind === "bounce") tl.to(a, { dy: -14, duration: 0.3 });
      this.loop = tl;
      if (kind === "scrub" || kind === "shiver") {
        const water = Object.values(P).filter((g) => g._shown).map((g) => g.querySelector(".water")).filter(Boolean);
        water.forEach((w) => tl.add(gsap.to(w, { strokeDashoffset: -96, duration: 0.6, ease: "none", repeat: -1 }), 0));
        if (P.bubbles._shown) P.bubbles.querySelectorAll(".bubble-dot").forEach((b, i) =>
          tl.add(gsap.to(b, { y: -18 - (i % 3) * 8, x: (i % 2 ? 6 : -6), duration: 1.4 + (i % 4) * 0.3, ease: "sine.inOut", repeat: -1, yoyo: true }), 0));
      }
    },

    /* Act out a choice. Returns where its puffs start. */
    act(sceneId, choiceId, opts) {
      const c = CHOICE[sceneId] && CHOICE[sceneId][choiceId];
      if (!c) return { x: ANCHOR.x, y: ANCHOR.y - 400 };
      this.setPose(c.pose, Object.assign({ props: c.props }, opts));
      return c.src();
    },
    source(sceneId, choiceId) {
      const c = CHOICE[sceneId] && CHOICE[sceneId][choiceId];
      return c ? c.src() : { x: ANCHOR.x, y: ANCHOR.y - 400 };
    },

    /* Stand aside (results onward) so the centre stays clear. */
    moveTo(x, scale) {
      gsap.to(this.root, { attr: { transform: `translate(${x} ${ANCHOR.y}) scale(${scale || 1})` }, duration: RM ? 0 : 0.8, ease: "power3.inOut" });
    },
    home() { this.moveTo(ANCHOR.x, 1); }
  };

  window.Carbon.spencer = Spencer;
})();
