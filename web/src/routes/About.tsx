import { useStore } from "../store";

export function About() {
  const meta = useStore((s) => s.meta)!;
  const byStatus = (s: string) => meta.sources.filter((x) => x.status === s);
  const order = ["real", "ok", "fallback", "illustrative", "failed"];
  return (
    <div className="page">
      <p><a href="/">← Back to the map</a></p>
      <h1>What is real, what is illustrative</h1>
      <div className="notice">
        <strong>Illustrative scenario · fictional storm · no organization has committed to these figures.</strong><br />
        Real institutions and places; a fictional storm (Hurricane Delta-26); illustrative quantities.
        Every number on the map carries a source tag and date. No logos; text names only.
      </div>
      <p>
        <strong>Real</strong>: countries, administrative boundaries, populated places, airports, ports, roads,
        hurricane tracks, country populations, and the team's Country Readiness table (EOCs, receivers, readiness
        tiers, early-action money). Home Depot's two Acapulco stores are real locations.
        <br />
        <strong>Illustrative</strong>: shelters and warehouse/DC locations, storm-season stock, the Delta-26 forecast,
        and (where a real source was unreachable) the subnational vulnerability index.
      </p>

      <h2>Sources ({meta.sources.length}) · baseline v{meta.version}</h2>
      <table>
        <thead><tr><th>Source</th><th>Status</th><th>License</th><th>Note</th></tr></thead>
        <tbody>
          {order.flatMap((st) => byStatus(st)).map((s) => (
            <tr key={s.id}>
              <td>{s.url ? <a href={s.url} target="_blank" rel="noreferrer">{s.name}</a> : s.name}<br /><span className="pill">{s.id}</span></td>
              <td className={"status-" + s.status}>{s.status}</td>
              <td>{s.license ?? "—"}</td>
              <td style={{ color: "var(--muted)" }}>{s.note ?? ""}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <h2>Map layers</h2>
      <table>
        <thead><tr><th>Layer</th><th>Tier</th><th>Contents</th><th>Source</th></tr></thead>
        <tbody>
          {meta.layers.map((l) => (
            <tr key={l.id}><td>{l.name}</td><td>{l.owner_tier}</td><td style={{ color: "var(--muted)" }}>{l.contents}</td><td>{l.source_id}</td></tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
