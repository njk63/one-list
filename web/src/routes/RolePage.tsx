// Role page (the player's own dashboard). Step 1 ships a minimal shell: seat +
// alert band + Map link, enough to prove the join/permission wiring. The demo-style
// header, sidebar, Home ("Now"), and modules are built in MERGE-PLAN steps 2–4.
import { useEffect } from "react";
import { useGame } from "../game/gameStore";
import { entityById } from "@one-list/shared";
import { fmtH } from "../format";
import { STAGE_META, onStage } from "../components/design";

const SIAT: Record<string, string> = { BLUE: "#2F6FEB", GREEN: "#1FA35B", YELLOW: "#E7B416", ORANGE: "#EA6A12", RED: "#D8322E", AFTER: "#8C96A3" };

export function RolePage() {
  const { snap, connect, seat, leave, looked } = useGame();
  useEffect(() => { connect(); }, [connect]);
  useEffect(() => { if (seat) looked(); }, [seat, looked]);

  if (!seat) return <div className="page"><h1>No seat</h1><p>You are not seated. <a href="/join">Join a role →</a></p></div>;
  const ent = entityById(seat);
  const f = snap?.frame;
  const color = f?.color ?? "BLUE";

  return (
    <div className="role-shell">
      <header className="role-topbar">
        <span className="ctrl-wm">Puente</span>
        {f && <span className="color-chip" style={{ background: SIAT[color], color: onStage(color) }}>{STAGE_META[color]?.name ?? color}{f.held ? " · held" : ""}</span>}
        {f && <span className="role-hmin num">{fmtH(f.hMinus)}</span>}
        <span className="role-entity">{ent?.name ?? seat}</span>
        <span className="spacer" />
        <a className="btn ghost" href="/">Map</a>
        <a className="btn ghost" href="/join" onClick={() => leave()}>Change role</a>
      </header>

      <div className="role-illus">Illustrative scenario · fictional storm · no organization has committed to these figures</div>

      <main className="role-body">
        <h1>{ent?.name ?? seat}</h1>
        <p className="role-blurb">{ent?.blurb}</p>
        <p className="notice">Your dashboard (Home and modules) is being built. Your actions already flow to the shared map, projector, and the list. Open the <a href="/">Map</a> to see them.</p>
      </main>
    </div>
  );
}
