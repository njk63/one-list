// Role page: the player's own dashboard, in the demo's shell. Step 2 ships the
// shell + alert band + a Home placeholder and per-module placeholders; Home "Now"
// (step 3) and the modules (step 4) fill the body. Routing: /role = Home,
// /role/<moduleId> = that module.
import { useEffect } from "react";
import { useGame } from "../game/gameStore";
import { entityById } from "@one-list/shared";
import { STAGE_META } from "../components/design";
import { RoleShell } from "../role/RoleShell";
import { isModuleId, MODULE_BY_ID, type ModuleId } from "../role/modules";
import { roleView } from "../role/data";

const SIAT: Record<string, string> = { BLUE: "#1D4ED8", GREEN: "#15803D", YELLOW: "#FACC15", ORANGE: "#C2410C", RED: "#B91C1C", AFTER: "#475569" };
const onStage = (c: string) => (c === "YELLOW" ? "#1B1D20" : "#fff");

// The role's one-line job at this color (demo "what's your job now"). Generic stage
// meaning for step 2; step 3 tailors it per role.
function roleJob(group: string, color: string): string {
  return STAGE_META[color]?.meaning ?? "";
}

export function RolePage() {
  const { snap, connect, seat, looked } = useGame();
  useEffect(() => { connect(); }, [connect]);
  useEffect(() => { if (seat) looked(); }, [seat, looked]);

  if (!seat) return <div className="page"><h1>No seat</h1><p>You are not seated. <a href="/join">Join a role →</a></p></div>;

  // Which module is open?
  const sub = location.pathname.replace(/^\/role\/?/, "").split("/")[0];
  const active: ModuleId = isModuleId(sub) ? sub : "home";

  return (
    <RoleShell seat={seat} active={active}>
      {active === "home" ? <Home seat={seat} snap={snap} /> : <ModulePlaceholder id={active} seat={seat} snap={snap} />}
    </RoleShell>
  );
}

function AlertBand({ snap, seat }: { snap: any; seat: string }) {
  const ent = entityById(seat);
  const f = snap?.frame;
  if (!f) return <div className="alert-band loading">Waiting for the scenario…</div>;
  const color = f.color;
  const cat = f.category ? `Category ${f.category}` : "—";
  // hMinus is hours relative to landfall: negative before, 0 at, positive after.
  const h = Math.round(f.hMinus);
  const hrs = h < 0 ? `landfall in ${Math.abs(h)} h` : h === 0 ? "at landfall" : `landfall ${h} h ago`;
  return (
    <div className="alert-band" style={{ background: SIAT[color], color: onStage(color) }}>
      <div className="ab-top"><span className="ab-name">{STAGE_META[color]?.name ?? color}</span><span className="ab-meta">{cat} · {hrs}{f.held ? " · held" : ""}</span></div>
      <div className="ab-job">{roleJob(ent?.group ?? "", color)}</div>
      <div className="ab-auto">The alert color changed on its own with the official forecast.{ent?.group === "government" ? " You can hold it or advance early." : ""}</div>
    </div>
  );
}

function Home({ seat, snap }: { seat: string; snap: any }) {
  const ent = entityById(seat);
  const rv = roleView(snap, seat);
  return (
    <>
      <AlertBand snap={snap} seat={seat} />
      <h1 className="rs-h1">{ent?.name ?? seat}</h1>
      <p className="rs-blurb">{ent?.blurb}</p>
      <section className="rs-card">
        <h2>Needs your action <span className="rs-count">{rv.totalActions}</span></h2>
        <p className="rs-note">Your Home “Now” — since you last looked, the items that need you, your four numbers,
          and the next hours — is being built (step 3). The nav badges already count your open items, and your
          actions already flow to the shared map, projector, and the list.</p>
        <p><a className="btn" href="/">Open the Map →</a></p>
      </section>
    </>
  );
}

function ModulePlaceholder({ id, seat, snap }: { id: ModuleId; seat: string; snap: any }) {
  const m = MODULE_BY_ID[id];
  const rv = roleView(snap, seat);
  return (
    <>
      <h1 className="rs-h1">{m.name}</h1>
      <section className="rs-card">
        <h2>{m.name} <span className="rs-count">{rv.counts[id] ?? 0}</span></h2>
        <p className="rs-note">This module is being built (step 4). Your open items here are counted in the nav.
          For now, use the <a href="/control">Control</a> console or the <a href="/">Map</a>.</p>
      </section>
    </>
  );
}
