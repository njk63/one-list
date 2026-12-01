import { useEffect, useState } from "react";
import booleanPointInPolygon from "@turf/boolean-point-in-polygon";
import { useStore } from "../store";
import { fetchCountry, sitesOnce } from "../api";
import { KIND_LABEL } from "../colors";
import type { CountryDetail } from "../types";

const fmt = (n: number | null | undefined) => (n == null ? "n/a" : n.toLocaleString());

export function ContextPanel() {
  const selection = useStore((s) => s.selection);
  const tier = useStore((s) => s.tier);
  const select = useStore((s) => s.select);
  if (!selection) return null;
  return (
    <div className="context-panel">
      <button className="close" onClick={() => { select(null); useStore.getState().clearSummary(); }}>×</button>
      {selection.type === "site" && <SiteDetail id={selection.id} />}
      {selection.type === "country" && <CountryPanel code={selection.code} member={tier !== "PUBLIC"} />}
      {selection.type === "summary" && <AreaSummary member={tier !== "PUBLIC"} />}
    </div>
  );
}

function SiteDetail({ id }: { id: string }) {
  const [p, setP] = useState<any>(null);
  useEffect(() => { sitesOnce().then((fc) => setP(fc.features.find((f) => (f.properties as any).id === id)?.properties ?? null)); }, [id]);
  if (!p) return <p>Loading site…</p>;
  return (
    <div>
      <div className="h2">{p.name}</div>
      <div className="sub">{KIND_LABEL[p.kind] ?? p.kind} · {p.actor}</div>
      <div className="row"><span className="k">Owner</span><span>{p.owner}</span></div>
      {p.capacityPeople != null && <div className="row"><span className="k">Capacity</span><span>{fmt(p.capacityPeople)} people</span></div>}
      {p.capacityPallets != null && <div className="row"><span className="k">Capacity</span><span>{fmt(p.capacityPallets)} pallets</span></div>}
      <div className="row"><span className="k">Municipality</span><span>{p.municipality || "—"}</span></div>
      <div className="row"><span className="k">Country</span><span>{p.country || "—"}</span></div>
      <div className="row"><span className="k">In impact zone</span><span>{p.inImpactZone ? "Yes" : "No"}</span></div>
      <div className="row"><span className="k">Data</span><span>{p.real ? "Verified/real" : "Illustrative"}</span></div>
      <div className="src-tag">Source: {p.sourceTag} ({p.sourceId}) · as of {String(p.asOf).slice(0, 10)}</div>
    </div>
  );
}

function CountryPanel({ code, member }: { code: string; member: boolean }) {
  const [d, setD] = useState<CountryDetail | null>(null);
  useEffect(() => { fetchCountry(code).then(setD).catch(() => setD(null)); }, [code]);
  if (!d) return <p>Loading country…</p>;
  const c = d.country;
  const byKind: Record<string, number> = {};
  for (const r of d.counts) byKind[r.kind] = (byKind[r.kind] ?? 0) + r.c;
  const tierCls = "tier-" + c.tier.replace(/\s/g, "");
  return (
    <div>
      <div className="h2">{c.name}</div>
      <div className="sub">EOC: {c.eoc_agency} · {c.eoc_city}</div>
      <div className="kv">
        <span className="k">Lead receiver</span><span>{c.lead_receiver}{c.backup_receiver ? ` (backup: ${c.backup_receiver})` : ""}</span>
        <span className="k">Convener</span><span>{c.convener ?? "—"}</span>
        <span className="k">Regional support</span><span>{c.regional_body ?? "none"}</span>
        <span className="k">Population</span><span>{fmt(c.population)}</span>
        <span className="k">Risk index</span><span>{c.risk_index != null ? c.risk_index.toFixed(2) : "n/a"}</span>
        <span className="k">Admin-1 / Admin-2</span><span>{d.admin1Count} / {d.admin2Count}</span>
      </div>
      {member ? (
        <>
          <div className="group-title">Pact (Member)</div>
          <div className="kv">
            <span className="k">Readiness tier</span><span className={tierCls}>{c.tier}</span>
            <span className="k">Business seat today</span><span>{c.business_seat_today}</span>
            <span className="k">Early-action locked in</span><span>{c.early_action_chf != null ? `CHF ${fmt(c.early_action_chf)}` : "none"}</span>
          </div>
        </>
      ) : <div className="notice" style={{ fontSize: 12 }}>Switch to Member tier to see readiness tier, business seat, and early-action money.</div>}
      <div className="group-title">Sites in country</div>
      <div className="kv">
        {Object.entries(byKind).sort((a, b) => b[1] - a[1]).map(([k, n]) => (
          <span key={k}><span className="pill">{n}</span> {KIND_LABEL[k] ?? k}</span>
        ))}
      </div>
      <div className="src-tag">Source: {c.source_id} · EOC coords approx.</div>
    </div>
  );
}

function AreaSummary({ member }: { member: boolean }) {
  const summaryCountries = useStore((s) => s.summaryCountries);
  const summaryPolygon = useStore((s) => s.summaryPolygon);
  const meta = useStore((s) => s.meta)!;
  const [sites, setSites] = useState<GeoJSON.FeatureCollection | null>(null);
  useEffect(() => { sitesOnce().then(setSites); }, []);
  if (!sites) return <p>Loading…</p>;

  // Which sites are in scope?
  let inScope: any[];
  let countryCodes: string[];
  let label: string;
  if (summaryPolygon) {
    inScope = sites.features.filter((f) => booleanPointInPolygon((f.geometry as any).coordinates, summaryPolygon as any)).map((f) => f.properties);
    countryCodes = [...new Set(inScope.map((p) => p.country).filter(Boolean))];
    label = "Drawn polygon";
  } else {
    countryCodes = summaryCountries;
    inScope = sites.features.filter((f) => countryCodes.includes((f.properties as any).country)).map((f) => f.properties);
    label = `${countryCodes.length} countries selected`;
  }
  if (!countryCodes.length && !inScope.length) return <div><div className="h2">Area summary</div><p className="sub">Shift-click countries or draw a polygon.</p></div>;

  const countries = meta.countries.filter((c) => countryCodes.includes(c.code));
  const byKind: Record<string, number> = {};
  for (const p of inScope) byKind[p.kind] = (byKind[p.kind] ?? 0) + 1;
  const warehousePallets = inScope.filter((p) => ["warehouse", "staging", "collection"].includes(p.kind))
    .reduce((a, p) => a + (p.capacityPallets ?? 0), 0);
  const population = countries.reduce((a, c) => a + (c.population ?? 0), 0);
  const admin2 = summaryPolygon ? null : meta.adminAreas.filter((a) => a.level === 2 && countryCodes.includes(a.country_code)).length;
  const exceptionLane = countries.filter((c) => c.tier === "Exception lane").map((c) => c.name);
  const earlyActionCount = countries.filter((c) => c.early_action_chf).length;
  const leadReceivers = [...new Set(countries.map((c) => c.lead_receiver))];

  const csv = () => {
    const rows = [["kind", "count"], ...Object.entries(byKind)];
    const blob = new Blob([rows.map((r) => r.join(",")).join("\n")], { type: "text/csv" });
    const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = "area-summary.csv"; a.click();
  };

  return (
    <div>
      <div className="h2">Cross-border summary</div>
      <div className="sub">{label}</div>
      <div className="kv">
        <span className="k">Countries</span><span>{countryCodes.join(", ") || "—"}</span>
        {admin2 != null && <><span className="k">Admin-2 areas</span><span>{fmt(admin2)}</span></>}
        <span className="k">Population{summaryPolygon ? " (country totals)" : ""}</span><span>{fmt(population)}</span>
        <span className="k">Lead receivers</span><span>{leadReceivers.join(", ") || "—"}</span>
        <span className="k">Warehouse space</span><span>{fmt(warehousePallets)} pallets</span>
        {member && <><span className="k">Early-action plans</span><span>{earlyActionCount} of {countries.length}</span></>}
        {member && <><span className="k">Exception lane</span><span>{exceptionLane.length ? exceptionLane.join(", ") : "none"}</span></>}
      </div>
      <div className="group-title">Sites in scope ({inScope.length})</div>
      <div className="kv">
        {Object.entries(byKind).sort((a, b) => b[1] - a[1]).map(([k, n]) => (
          <span key={k}><span className="pill">{n}</span> {KIND_LABEL[k] ?? k}</span>
        ))}
      </div>
      <div style={{ marginTop: 10 }}><button className="btn ghost" onClick={csv}>View as table (CSV)</button></div>
      {summaryPolygon && <div className="src-tag">Polygon summary counts sites inside the shape; population is the total of the countries touched.</div>}
    </div>
  );
}
