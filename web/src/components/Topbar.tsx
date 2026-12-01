import { useState } from "react";
import { useStore } from "../store";
import { sitesOnce } from "../api";

export function Topbar() {
  const mode = useStore((s) => s.mode);
  const setMode = useStore((s) => s.setMode);
  const tier = useStore((s) => s.tier);
  const setTier = useStore((s) => s.setTier);
  const select = useStore((s) => s.select);
  const meta = useStore((s) => s.meta)!;
  const [q, setQ] = useState("");

  async function search(e: React.FormEvent) {
    e.preventDefault();
    const term = q.trim().toLowerCase();
    if (!term) return;
    const country = meta.countries.find((c) => c.name.toLowerCase().includes(term) || c.code.toLowerCase() === term);
    if (country) { select({ type: "country", code: country.code }); return; }
    const sites = await sitesOnce();
    const hit = sites.features.find((f) => {
      const p = f.properties as any;
      return String(p.id).toLowerCase() === term || String(p.name).toLowerCase().includes(term) || String(p.owner).toLowerCase().includes(term);
    });
    if (hit) select({ type: "site", id: (hit.properties as any).id });
  }

  return (
    <div className="topbar">
      <div className="brand">One List <small>regional readiness map</small></div>
      <div className="seg" title="Explore · Action (run Delta-26) · Review (replay)">
        <button className={mode === "explore" ? "on" : ""} onClick={() => setMode("explore")}>Explore</button>
        <button className={mode === "action" ? "on" : ""} onClick={() => setMode("action")}>Action</button>
        <button className={mode === "review" ? "on" : ""} onClick={() => setMode("review")}>Review</button>
      </div>
      <form onSubmit={search}>
        <input type="search" placeholder="Search place, organization, site ID…" value={q} onChange={(e) => setQ(e.target.value)} />
      </form>
      <div className="spacer" />
      <span className="badge illus-badge" title="Every number is illustrative.">
        Illustrative scenario · fictional storm · no organization has committed to these figures
      </span>
      <div className="seg" title="Access tier — hides or reveals Member/EOC fields and layers">
        {([["PUBLIC", "Public"], ["MEMBER", "Member"], ["EOC", "EOC"]] as const).map(([t, label]) => (
          <button key={t} className={tier === t ? "on" : ""} onClick={() => setTier(t)}>{label}</button>
        ))}
      </div>
      <a href="/about" className="pill">About</a>
      <a href="/admin" className="pill">Admin</a>
    </div>
  );
}
