// Headless render check (reviewer item R1): confirm site clusters AND historical
// tracks actually render — once online, once with all non-localhost network
// blocked (offline fallback + bundled glyphs). Requires the server on :8080
// serving the built web app. Exits non-zero if anything required is missing.
import { chromium } from "playwright";

const URL = process.env.URL || "http://localhost:8080/";

async function probe(page) {
  await page.waitForFunction(() => window.__mapReady === true, { timeout: 25000 });
  // let a render pass place symbols
  await page.waitForTimeout(2500);
  return page.evaluate(() => {
    const m = window.__map;
    const q = (layer) => { try { return m.queryRenderedFeatures({ layers: [layer] }).length; } catch { return -1; } };
    const src = (s) => { try { return m.querySourceFeatures(s).length; } catch { return -1; } };
    return {
      clusters: q("clusters"),            // site clustering geometry
      clusterLabels: q("cluster-count"),  // needs glyphs (fonts)
      sitesPt: q("sites-pt"),
      tracksLine: q("tracks-line"),       // historical track geometry
      tracksLabel: q("tracks-label"),     // needs glyphs
      tracksSrc: src("tracks"),
      styleLoaded: m.isStyleLoaded(),
    };
  });
}

function assess(tag, r) {
  const ok = r.clusters > 0 && r.tracksLine > 0 && r.clusterLabels > 0;
  console.log(`[${tag}]`, JSON.stringify(r), ok ? "✓ PASS" : "✗ FAIL");
  return ok;
}

const browser = await chromium.launch();
let pass = true;
try {
  // online
  const c1 = await browser.newContext();
  const p1 = await c1.newPage();
  p1.on("console", (m) => m.type() === "error" && console.log("  console.error:", m.text()));
  await p1.goto(URL, { waitUntil: "domcontentloaded" });
  pass = assess("online", await probe(p1)) && pass;
  await c1.close();

  // network blocked (only localhost allowed → offline fallback + bundled fonts)
  const c2 = await browser.newContext();
  await c2.route("**/*", (route) => {
    const u = route.request().url();
    (u.startsWith("http://localhost") || u.startsWith("http://127.0.0.1")) ? route.continue() : route.abort();
  });
  const p2 = await c2.newPage();
  p2.on("console", (m) => m.type() === "error" && console.log("  console.error:", m.text()));
  await p2.goto(URL, { waitUntil: "domcontentloaded" });
  pass = assess("blocked", await probe(p2)) && pass;
  await c2.close();
} finally {
  await browser.close();
}
console.log(pass ? "\nALL RENDER CHECKS PASSED" : "\nRENDER CHECKS FAILED");
process.exit(pass ? 0 : 1);
