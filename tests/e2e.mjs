// End-to-end check: node tests/e2e.mjs [--shots]
// Opens index.html from file:// in the installed Chrome with ALL network blocked (proves offline),
// drives ?demo=1&manual=1 by keyboard, checks numbers, console errors, layout; saves screenshots.
import { chromium } from "playwright-core";
import { fileURLToPath, pathToFileURL } from "node:url";
import path from "node:path";
import fs from "node:fs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const url = pathToFileURL(path.join(root, "index.html")).href;
const outDir = path.join(root, ".impeccable", "review");
fs.mkdirSync(outDir, { recursive: true });
const SHOTS = process.argv.includes("--shots");

const failures = [];
const check = (cond, msg) => { if (!cond) failures.push(msg); console.log((cond ? "  ok  " : "  FAIL ") + msg); };
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

const browser = await chromium.launch({ channel: "chrome", headless: true });

async function open(viewport, query = "", opts = {}) {
  const ctx = await browser.newContext({ viewport, reducedMotion: opts.reducedMotion || "no-preference", deviceScaleFactor: 1 });
  await ctx.route(/^(?!file:)/, (r) => r.abort());
  const page = await ctx.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(String(e)));
  page.on("console", (m) => { if (m.type() === "error") errors.push(m.text()); });
  await page.goto(url + query);
  await page.waitForFunction(() => document.fonts.status === "loaded");
  await wait(600);
  return { ctx, page, errors };
}
const counter = (page) => page.$eval("#counterKg", (e) => e.textContent);
const indicator = (page) => page.$eval("#demoInd span", (e) => e.textContent);
const shot = async (page, name) => { if (SHOTS) await page.screenshot({ path: path.join(outDir, name + ".png") }); };

/* ---------- 1. Demo manual at 1920x1080, keyboard only ---------- */
console.log("demo manual 1920x1080");
{
  const { ctx, page, errors } = await open({ width: 1920, height: 1080 }, "?demo=1&manual=1");
  check(await page.evaluate(() => document.fonts.check("40px 'Bagel Fat One'")), "Bagel Fat One loads offline");
  check((await indicator(page)) === "1 / 11", "indicator starts at 1 / 12");
  check((await page.textContent("#card")).includes("Hans Chundekad"), "team names on the first screen");
  await shot(page, "desktop");
  const press = async (k, ms = 1500) => { await page.keyboard.press(k); await wait(ms); };
  const names = ["hero", "shower", "commute", "lunch", "autoplay", "results", "fate", "analogy", "feedbacks", "swap", "closing"];
  const subs = { autoplay: 3, fate: 2, analogy: 5, feedbacks: 3 };
  let resultsKg = null;
  for (let i = 1; i < names.length; i++) {
    await press("ArrowRight", names[i] === "swap" ? 4500 : 2200);
    check((await indicator(page)) === `${i + 1} / 11`, `→ reaches ${names[i]} (${i + 1} / 11)`);
    if (names[i] === "results") { resultsKg = await counter(page); check(resultsKg === "12.1", `results counter 12.1 (got ${resultsKg})`); }
    await shot(page, "step-" + String(i + 1).padStart(2, "0") + "-" + names[i]);
    for (let s = 1; s < (subs[names[i]] || 1); s++) { await press("Space", 1600); await shot(page, `step-${String(i + 1).padStart(2, "0")}-${names[i]}-${s + 1}`); }
  }
  check((await counter(page)) === "2.2", `after swaps counter 2.2 (got ${await counter(page)})`);
  check((await page.textContent("#card")).includes("Small choices"), "closing line shows");
  // back into the swap and forward again: same numbers
  await press("ArrowLeft", 4500);
  check((await indicator(page)).startsWith("10 /"), "← goes back to step 10");
  check((await counter(page)) === "2.2", "back on swap: counter 2.2");
  for (let k = 0; k < 6; k++) await press("ArrowLeft", 250);
  await wait(1500);
  await page.keyboard.press("ArrowRight"); await wait(2000);
  // R restarts
  await press("r", 1500);
  check((await indicator(page)) === "1 / 11", "R restarts to 1 / 11");
  // jump straight to results via keys and check deterministic numbers
  for (let k = 0; k < 4; k++) await press("ArrowRight", 1400);
  await press("ArrowRight", 600); await press("ArrowRight", 600); await press("ArrowRight", 2400);
  check((await counter(page)) === "12.1", `restart → results again 12.1 (got ${await counter(page)})`);
  check(errors.length === 0, "no console errors (demo) " + errors.join(" | "));
  await ctx.close();
}

/* ---------- 2. Normal play at 390x844 ---------- */
console.log("normal 390x844");
{
  const { ctx, page, errors } = await open({ width: 390, height: 844 });
  await shot(page, "mobile");
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
  check(!overflow, "no horizontal scroll at 390");
  await page.click("#startBtn"); await wait(1200);
  check(await page.$eval("#nextBtn", (b) => b.disabled), "Next disabled until a choice is made");
  await page.click('.choice[data-choice="long"]'); await wait(1600);
  await shot(page, "mobile-shower");
  await page.click("#nextBtn"); await wait(1200);
  await page.keyboard.press("1"); await wait(1500);
  await shot(page, "mobile-commute");
  await page.click("#nextBtn"); await wait(1200);
  await page.click('.choice[data-choice="beef"]'); await wait(1200);
  await page.click("#nextBtn"); await wait(800);
  await page.click("#nextBtn"); await wait(1200); // autoplay: dinner
  await page.click("#nextBtn"); await wait(1200); // autoplay: bedtime
  await page.click("#nextBtn"); await wait(1500);
  check((await counter(page)) === "12.1", `normal play results 12.1 (got ${await counter(page)})`);
  await shot(page, "mobile-results");
  const cardOverflow = await page.evaluate(() => [...document.querySelectorAll("#card *")].some((e) => e.getBoundingClientRect().right > window.innerWidth + 1));
  check(!cardOverflow, "card content fits 390 width");
  await page.click("#sourcesBtn"); await wait(500);
  check(await page.$eval("#panel", (d) => d.open), "sources panel opens");
  await shot(page, "mobile-sources");
  check(errors.length === 0, "no console errors (mobile) " + errors.join(" | "));
  await ctx.close();
}

/* ---------- 3. Reduced motion ---------- */
console.log("reduced motion 1440x900");
{
  const { ctx, page, errors } = await open({ width: 1440, height: 900 }, "?demo=1&manual=1", { reducedMotion: "reduce" });
  for (let k = 0; k < 6; k++) { await page.keyboard.press("ArrowRight"); await wait(700); }
  await page.keyboard.press("ArrowRight"); await wait(700);
  check((await counter(page)) === "12.1", "reduced motion: results 12.1");
  await shot(page, "laptop-reduced");
  check(errors.length === 0, "no console errors (reduced) " + errors.join(" | "));
  await ctx.close();
}

await browser.close();
console.log(failures.length ? `\n${failures.length} FAILED` : "\nALL PASSED");
process.exit(failures.length ? 1 : 0);
