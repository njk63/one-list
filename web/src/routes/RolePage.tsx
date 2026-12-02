// Role page: the player's own dashboard, in the demo's shell. Step 2 ships the
// shell + alert band + a Home placeholder and per-module placeholders; Home "Now"
// (step 3) and the modules (step 4) fill the body. Routing: /role = Home,
// /role/<moduleId> = that module.
import { useEffect } from "react";
import { useGame } from "../game/gameStore";
import { RoleShell } from "../role/RoleShell";
import { Home } from "../role/Home";
import { isModuleId, MODULE_BY_ID, type ModuleId } from "../role/modules";
import { roleView } from "../role/data";

export function RolePage() {
  const { snap, connect, seat, looked } = useGame();
  useEffect(() => { connect(); }, [connect]);
  useEffect(() => { if (seat) looked(); }, [seat, looked]);

  if (!seat) return <div className="page"><h1>No seat</h1><p>You are not seated. <a href="/join">Join a role →</a></p></div>;

  // Which module is open? /role = Home, /role/<id> = that module.
  const sub = location.pathname.replace(/^\/role\/?/, "").split("/")[0];
  const active: ModuleId = isModuleId(sub) ? sub : "home";

  return (
    <RoleShell seat={seat} active={active}>
      {active === "home" ? <Home seat={seat} /> : <ModulePlaceholder id={active} seat={seat} snap={snap} />}
    </RoleShell>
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
          For now, act from your Home “Now” list, the <a href="/control">Control</a> console, or the <a href="/">Map</a>.</p>
      </section>
    </>
  );
}
