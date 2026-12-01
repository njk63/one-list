import { useEffect, useState } from "react";
import { useGame } from "../game/gameStore";

// Append-only event ledger (§8.5b): time, actor, action, detail, verification.
const VERIF: Record<string, { label: string; cls: string }> = {
  PLEDGE_RELEASED: { label: "Confirmed", cls: "status-ok" },
  DISPATCH: { label: "Confirmed", cls: "status-ok" },
  ARRIVED: { label: "Delivered, unverified", cls: "status-fallback" },
  STRANDED: { label: "Disputed", cls: "status-failed" },
  ZONE_LOSS: { label: "Engine", cls: "status-illustrative" },
  REJECTED: { label: "Rejected (rule)", cls: "status-failed" },
  INJECT: { label: "Control", cls: "status-illustrative" },
  COLOR: { label: "Engine", cls: "status-illustrative" },
  APPROVE_NEEDS: { label: "EOC-approved", cls: "status-real" },
  ISSUE_WAIVER: { label: "Confirmed", cls: "status-ok" },
  LANDFALL: { label: "Engine", cls: "status-illustrative" },
};

export function Log() {
  const { snap, connect } = useGame();
  const [filter, setFilter] = useState("");
  useEffect(() => { connect(); }, [connect]);
  if (!snap) return <div className="page"><p><a href="/control">← Control</a></p><h1>Ledger</h1><p>Connecting…</p></div>;
  const rows = snap.log.filter((e) => !filter || e.actor.includes(filter) || e.type.includes(filter.toUpperCase())).slice().reverse();
  return (
    <div className="page">
      <p><a href="/control">← Control</a> · <a href="/">Map</a></p>
      <h1>Ledger <span className="pill">{snap.logLen} events · {snap.runId}</span></h1>
      <p>Append-only; a correction is a new entry that supersedes the old one. Verification per §8.5b.
        <input placeholder="filter actor/type…" value={filter} onChange={(e) => setFilter(e.target.value)} style={{ marginLeft: 10 }} /></p>
      <table>
        <thead><tr><th>#</th><th>Game&nbsp;H</th><th>Actor</th><th>Action</th><th>Detail</th><th>Verification</th></tr></thead>
        <tbody>
          {rows.map((e) => {
            const v = VERIF[e.type] ?? { label: "Logged", cls: "" };
            const hMinus = Math.round(e.t - 76);
            return (
              <tr key={e.seq}>
                <td>{e.seq}</td>
                <td className="tabular">H{hMinus <= 0 ? "" : "+"}{hMinus}</td>
                <td>{e.actor}</td>
                <td>{e.type}</td>
                <td style={{ color: "var(--muted)" }}>{JSON.stringify(e.payload).slice(0, 80)}</td>
                <td className={v.cls}>{v.label}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
