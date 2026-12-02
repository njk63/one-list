// R41 check: a past-storm pill in Explore can be turned off. Select a storm →
// its 150 km corridor layer and the cross-border summary sheet appear; click the
// same pill again → both are gone. Requires the server on :8080 serving the built
// web app. Exits non-zero if the toggle-off does not clear the corridor or sheet.
import { chromium } from "playwright";

const URL = process.env.URL || "http://localhost:8080/";
const corridorFeatures = (page) =>
  page.evaluate(() => { try { return window.__map.querySourceFeatures("summary-area").length; } catch { return -1; } });

const browser = await chromium.launch();
let pass = true;
try {
  const ctx = await browser.newContext();
  const page = await ctx.newPage();
  page.on("console", (m) => m.type() === "error" && console.log("  console.error:", m.text()));
  await page.goto(URL, { waitUntil: "domcontentloaded" });
  await page.waitForFunction(() => window.__mapReady === true, { timeout: 25000 });

  const pill = page.locator("button.storm").first();
  await pill.waitFor({ timeout: 10000 });

  // select
  await pill.click();
  await page.waitForTimeout(1200);
  const selCorridor = await corridorFeatures(page);
  const selSheet = await page.locator(".context-panel").count();
  const selPillOn = await pill.evaluate((el) => el.classList.contains("on"));
  const selOk = selCorridor > 0 && selSheet === 1 && selPillOn;
  console.log("[select]", JSON.stringify({ corridor: selCorridor, sheet: selSheet, pillOn: selPillOn }), selOk ? "✓" : "✗");

  // deselect (click the same pill again)
  await pill.click();
  await page.waitForTimeout(1200);
  const offCorridor = await corridorFeatures(page);
  const offSheet = await page.locator(".context-panel").count();
  const offPillOn = await pill.evaluate((el) => el.classList.contains("on"));
  const offOk = offCorridor === 0 && offSheet === 0 && !offPillOn;
  console.log("[deselect]", JSON.stringify({ corridor: offCorridor, sheet: offSheet, pillOn: offPillOn }), offOk ? "✓" : "✗");

  pass = selOk && offOk;
  await ctx.close();
} finally {
  await browser.close();
}
console.log(pass ? "\nR41 STORM TOGGLE CHECK PASSED" : "\nR41 STORM TOGGLE CHECK FAILED");
process.exit(pass ? 0 : 1);
