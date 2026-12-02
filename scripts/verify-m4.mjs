import { chromium } from "playwright";
const PIN = process.env.CONTROL_PIN || "0000"; // match the running server (R48/R61)
const b = await chromium.launch();
const ctx = await b.newContext();
let pass = true;
// /control: drive the 4 rounds
const p = await ctx.newPage();
p.on("console", m => m.type()==="error" && console.log("  ctrl err:", m.text()));
await p.goto("http://localhost:8080/control", { waitUntil: "domcontentloaded" });
await p.waitForSelector("text=Control");
await p.fill('input[value=""]', PIN).catch(()=>{});
// PIN field: find the small input near "PIN"
await p.getByRole("textbox").first().fill(PIN);
for (let i=0;i<6;i++){ await p.getByRole("button", { name: /Next round/ }).click(); await p.waitForTimeout(150); }
await p.waitForTimeout(400);
const g = await fetch("http://localhost:8080/api/game").then(x=>x.json());
console.log("control→ color", g.frame.color, "injects", g.injectsFired.length, "logLen", g.logLen, "before", Math.round(g.scores.shelterNeedsMetBeforeLandfall*100)+"%");
pass = pass && g.frame.color==="AFTER" && g.injectsFired.length===4 && g.logLen>50;
// act-as-role dispatch from the UI (rejected one)
const err0 = g.logLen;
await p.getByRole("button", { name: "Dispatch", exact: true }).click();
await p.waitForTimeout(300);
const g2 = await fetch("http://localhost:8080/api/game").then(x=>x.json());
console.log("after UI dispatch logLen", g2.logLen, "(was", err0+")");
pass = pass && g2.logLen > err0;
// R4: actor task list (glance + pinned + work list + grouped menus)
const rc = await p.locator(".roleconsole").count();
const glance = await p.locator(".glance .glance-num").count();
const menus = await p.locator(".menu-h").count();
const worklist = await p.locator(".worklist .wl-col").count();
console.log("roleconsole:", rc, "glance:", glance, "menus:", menus, "wl-cols:", worklist);
pass = pass && rc===1 && glance>=3 && menus===4 && worklist===3;
// R11: a non-G1 role has no color-override control in its task list
await p.locator(`.role-tab[data-role="N1"]`).click();
await p.waitForTimeout(150);
const n1Override = await p.locator(".pinned", { hasText: "Override" }).count();
await p.locator(`.role-tab[data-role="G1"]`).click();
await p.waitForTimeout(150);
console.log("N1 override controls:", n1Override, "(want 0)");
pass = pass && n1Override===0;
// R6: post an Offer (as a company) and allocate it (as G1) from the UI
await p.locator(`.role-tab[data-role="P3"]`).click();
await p.waitForTimeout(150);
await p.locator(".menu-h", { hasText: "Report" }).click();
await p.getByRole("button", { name: "Post Offer" }).first().click();
await p.waitForTimeout(300);
const off1 = (await fetch("http://localhost:8080/api/game").then(x=>x.json())).offers?.length ?? 0;
await p.getByRole("button", { name: /Allocate \(G1\)/ }).first().click();
await p.waitForTimeout(300);
const gO = await fetch("http://localhost:8080/api/game").then(x=>x.json());
const allocated = (gO.offers ?? []).some(o => o.status === "allocated");
console.log("offers posted:", off1, "allocated:", allocated);
pass = pass && off1>=1 && allocated;
// R7: extra-bank 40/28 → Discrepancy issue (two-party check)
await p.getByRole("button", { name: /Extra: 40\/28/ }).click();
await p.waitForTimeout(300);
const gD = await fetch("http://localhost:8080/api/game").then(x=>x.json());
const disc = (gD.issues ?? []).some(i => i.type === "discrepancy");
const recv = (gD.shipments ?? []).some(s => s.qty === 40 && s.receivedQty === 28);
console.log("discrepancy issue:", disc, "40/28 shipment:", recv);
pass = pass && disc && recv;
// R9: EOC board = four spec columns
const eocHeads = await p.locator(".eoc-cols .eoc-h").allInnerTexts();
const wanted = ["NEEDS UNCOVERED", "REQUESTS PENDING", "ISSUES OPEN", "COMMITMENTS LATE"];
const eocOk = eocHeads.length===4 && wanted.every((w,i)=>eocHeads[i].toUpperCase().startsWith(w));
console.log("eoc columns:", JSON.stringify(eocHeads));
pass = pass && eocOk;
// /projector (R3: map left + rail)
const pr = await ctx.newPage();
pr.on("console", m => m.type()==="error" && console.log("  proj err:", m.text()));
await pr.goto("http://localhost:8080/projector", { waitUntil: "domcontentloaded" });
await pr.waitForSelector(".proj-scores .score .v", { timeout: 8000 });
const metrics = await pr.locator(".proj-scores .score .v").count();
await pr.waitForFunction(() => window.__projmapReady === true, { timeout: 12000 }).catch(()=>{});
const mapReady = await pr.evaluate(() => window.__projmapReady === true);
const canvas = await pr.locator(".proj-map canvas").count();
const legend = await pr.locator(".proj-legend .ramp i").count();   // AI impact ramp steps
const issueFlags = await pr.evaluate(() => window.__projmap?.getSource?.("issueflags")?._data?.features?.length ?? 0);
console.log("projector metrics:", metrics, "mapReady:", mapReady, "canvas:", canvas, "legend:", legend, "issueFlags:", issueFlags);
pass = pass && metrics>=4 && mapReady && canvas>=1 && legend===4 && issueFlags>=1;
// /cards
const cp = await ctx.newPage();
await cp.goto("http://localhost:8080/cards", { waitUntil: "domcontentloaded" });
const cards = await cp.locator(".role-card").count();
console.log("cards:", cards);
pass = pass && cards===14;
// /log
const lp = await ctx.newPage();
await lp.goto("http://localhost:8080/log", { waitUntil: "domcontentloaded" });
await lp.waitForSelector("table tbody tr", { timeout: 8000 });
const rows = await lp.locator("table tbody tr").count();
// R10: verification column uses only the one badge vocabulary
const VOCAB = ["Estimated","Confirmed","Corroborated","AI draft","Disputed","Stale","Unverified","Auto-adopted"];
const badges = [...new Set(await lp.locator("table tbody tr td:last-child").allInnerTexts())];
const vocabOk = badges.length>0 && badges.every(b => VOCAB.includes(b.trim()));
console.log("log rows:", rows, "badge set:", JSON.stringify(badges), "vocabOk:", vocabOk);
pass = pass && rows>10 && vocabOk;
console.log(pass ? "M4 SURFACES PASS" : "M4 SURFACES FAIL");
await b.close(); process.exit(pass?0:1);
