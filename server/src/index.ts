// One List server (M2): serves the built web app, the processed geo files, and a
// small read API over the baseline SQLite DB, plus PIN-protected /admin edits.
// No runtime network calls (basemap tiles are fetched by the browser directly).
import express from "express";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { ROOT, getMeta, getSitesGeoJSON, getCountry, upsertSite, getVersions } from "./db.js";

const PORT = Number(process.env.PORT ?? 8080);
const CONTROL_PIN = process.env.CONTROL_PIN ?? "0000";
const app = express();
app.use(express.json({ limit: "1mb" }));

// ── read API ────────────────────────────────────────────────────────────────
app.get("/api/meta", (_req, res) => res.json(getMeta()));
app.get("/api/sites.geojson", (_req, res) => res.json(getSitesGeoJSON()));
app.get("/api/country/:code", (req, res) => {
  const c = getCountry(req.params.code.toUpperCase());
  return c ? res.json(c) : res.status(404).json({ error: "country not found" });
});
app.get("/api/versions", (_req, res) => res.json(getVersions()));
// Scenario JSON for Action mode (the engine runs client-side; deterministic).
app.get("/api/scenario/:id", (req, res) => {
  const file = join(ROOT, "data", `scenario-${req.params.id}.json`);
  if (!existsSync(file)) return res.status(404).json({ error: "scenario not found" });
  res.type("json").send(readFileSync(file, "utf8"));
});
app.get("/api/reference-run", (_req, res) => {
  const file = join(ROOT, "data", "reference-run.json");
  return existsSync(file) ? res.type("json").send(readFileSync(file, "utf8")) : res.status(404).json({ error: "not generated" });
});

// ── /admin write (PIN) — versioned edit (§12.1, /admin) ──────────────────────
app.post("/api/admin/site", (req, res) => {
  if ((req.header("x-control-pin") ?? "") !== CONTROL_PIN) return res.status(401).json({ error: "bad PIN" });
  const { patch, author } = req.body ?? {};
  if (!patch?.id) return res.status(400).json({ error: "patch.id required" });
  try {
    const version = upsertSite(patch, author || "admin");
    return res.json({ ok: true, version });
  } catch (e) {
    return res.status(500).json({ error: (e as Error).message });
  }
});

// ── static: processed geo + built web app ────────────────────────────────────
app.use("/geo", express.static(join(ROOT, "data", "geo"), { maxAge: "1h" }));
const webDist = join(ROOT, "web", "dist");
if (existsSync(webDist)) {
  app.use(express.static(webDist));
  // SPA fallback for client-side routes (/admin, /about, /review/:id).
  app.get("*", (req, res, next) => {
    if (req.path.startsWith("/api") || req.path.startsWith("/geo")) return next();
    res.sendFile(join(webDist, "index.html"));
  });
} else {
  app.get("/", (_req, res) => res.type("text").send("web/dist not built yet — run `npm run build` (dev: use the Vite server on 5173)."));
}

app.listen(PORT, () => console.log(`One List server on http://localhost:${PORT} (PIN ${CONTROL_PIN === "0000" ? "default 0000" : "set"})`));
