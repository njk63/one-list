import { useEffect, useState } from "react";
import { useStore } from "../store";
import { LAYER_GROUPS, KIND_LABEL } from "../colors";
import { sitesOnce } from "../api";

const RANK = { PUBLIC: 0, MEMBER: 1, EOC: 2 } as const;
// Sub-kinds that are Member-tier (shown with a lock until the tier switch allows).
const MEMBER_KINDS = new Set(["warehouse", "dc", "plant"]);
const SWATCH: Record<string, string> = { Hazard: "rgba(255,255,255,.18)", Government: "var(--gov)", NGOs: "var(--ngo)", Companies: "var(--company)", Pact: "rgba(150,195,235,.5)" };
const TOG_CLASS: Record<string, string> = { Government: "gov", NGOs: "", Companies: "co", Pact: "" };

// Layer rail (DESIGN Explore mockup): one pill per owner group with a round
// swatch and a count; a group opens to its sub-layers. Toggling the group or any
// of its sub-rows flips the whole owner layer (the engine toggles by owner).
export function LayerPanel() {
  const meta = useStore((s) => s.meta)!;
  const layerOn = useStore((s) => s.layerOn);
  const toggleLayer = useStore((s) => s.toggleLayer);
  const tier = useStore((s) => s.tier);
  const [counts, setCounts] = useState<Record<string, number>>({});
  const [open, setOpen] = useState<string>("layer-companies");
  const myRank = RANK[tier];
  const layerMeta = new Map(meta.layers.map((l) => [l.id, l]));

  useEffect(() => {
    sitesOnce().then((fc) => {
      const c: Record<string, number> = {};
      for (const f of fc.features) { const k = (f.properties as any).kind; if (k) c[k] = (c[k] ?? 0) + 1; }
      setCounts(c);
    }).catch(() => {});
  }, []);

  return (
    <div className="rail">
      {LAYER_GROUPS.map((g) => {
        const lm = layerMeta.get(g.id);
        const needRank = lm ? (RANK[lm.owner_tier as keyof typeof RANK] ?? 0) : 0;
        const locked = myRank < needRank;
        const on = !!layerOn[g.id] && !locked;
        const isOpen = open === g.id;
        const groupCount = g.kinds.reduce((s, k) => s + (counts[k] ?? 0), 0);
        const descriptor = g.id === "layer-hazard" ? "5 past storms" : g.id === "layer-pact" ? "tiers, regional bodies" : `${groupCount.toLocaleString()} sites`;
        if (!isOpen) {
          return (
            <div key={g.id} className={"pillbox grp" + (on ? "" : " off")} title={lm?.contents} onClick={() => setOpen(g.id)}>
              <span className="sw" style={{ background: SWATCH[g.group] }} />
              {g.group}
              <span className="cnt">{locked ? <span className="lock">🔒 {lm?.owner_tier}</span> : descriptor}</span>
            </div>
          );
        }
        return (
          <div key={g.id} className="glass open">
            <div className="head" onClick={() => setOpen("")}>
              <span className="sw" style={{ background: SWATCH[g.group] }} />{g.group}
            </div>
            {g.kinds.length === 0 && <div className="sub"><span className={"tog" + (on ? " on" : "")} onClick={() => !locked && toggleLayer(g.id)} />Readiness tiers & regional bodies</div>}
            {g.kinds.map((k) => {
              const memberLock = MEMBER_KINDS.has(k) && myRank < 1;
              return (
                <div key={k} className="sub" onClick={() => !locked && !memberLock && toggleLayer(g.id)}>
                  <span className={"tog" + (on && !memberLock ? " on " + TOG_CLASS[g.group] : "")} />
                  {KIND_LABEL[k] ?? k}
                  {k === "store" && g.id === "layer-companies" && <span className="sub-warn">Home Depot MX incomplete</span>}
                  {memberLock ? <span className="sublock">Member</span> : <span className="n num">{(counts[k] ?? 0).toLocaleString()}</span>}
                </div>
              );
            })}
          </div>
        );
      })}
    </div>
  );
}
