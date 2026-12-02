// Role-page shell in the demo's layout (MERGE-PLAN step 2): header (Puente logo,
// alert chip, ES, notifications, role + entity), scenario bar (storm, advisory,
// round, Map button), grouped sidebar (only built modules, with count badges), and
// a phone tab bar. One shell for every role; the body is passed in.
import { useState } from "react";
import { entityById, type RoleGroup } from "@one-list/shared";
import { useGame } from "../game/gameStore";
import { fmtH } from "../format";
import { STAGE_META } from "../components/design";
import { GROUPS, visibleModules, TABS, type ModuleId } from "./modules";
import { roleView } from "./data";
import { Icon } from "./icons";

const SIAT: Record<string, string> = { BLUE: "#1D4ED8", GREEN: "#15803D", YELLOW: "#FACC15", ORANGE: "#C2410C", RED: "#B91C1C", AFTER: "#475569" };
const onStage = (c: string) => (c === "YELLOW" ? "#1B1D20" : "#fff");
export const ROLE_ACCENT: Record<RoleGroup, string> = {
  government: "#4F46E5", company: "#DB2777", retail_association: "#B45309", ngo: "#0891B2", big_screen: "#475569",
};

function Badge({ count }: { count: number }) {
  if (!count) return null;
  return <span className="role-badge">{count}</span>;
}

export function RoleShell({ seat, active, children }: { seat: string; active: ModuleId; children: React.ReactNode }) {
  const { snap, leave } = useGame();
  const [lang, setLang] = useState<"en" | "es">("en"); // ES wired in step 6
  const ent = entityById(seat);
  const group = ent?.group ?? "ngo";
  const accent = ROLE_ACCENT[group];
  const f = snap?.frame;
  const color = f?.color ?? "BLUE";
  const rv = roleView(snap, seat);
  const round = (snap?.rounds ?? []).find((r: any) => r.color === color);
  const roundLabel = round ? (Number.isInteger(round.n) && round.n > 0 ? `Round ${round.n}` : round.n === 3.5 ? "Landfall" : "") : "";
  const go = (id: ModuleId) => { location.href = id === "home" ? "/role" : `/role/${id}`; };

  const mods = visibleModules(group);
  const tabIds: ModuleId[] = ["home", ...TABS[group]];

  return (
    <div className="role-shell" style={{ ["--accent" as any]: accent }}>
      {/* Header */}
      <header className="rs-header">
        <a className="rs-brand" href="/role"><span className="rs-logo"><Icon name="map" /></span><span className="rs-name">Puente</span></a>
        <a className="rs-alert" href="/role" style={{ background: SIAT[color], color: onStage(color) }}>
          <span className="rs-dot" />{STAGE_META[color]?.name ?? color}
          {f && <span className="rs-alert-t">· {fmtH(f.hMinus)}{f.held ? " · held" : ""}</span>}
        </a>
        <span className="spacer" />
        <button className="rs-lang" title="Language (English / Español) — coming" onClick={() => setLang(lang === "en" ? "es" : "en")}>{lang === "en" ? "ES" : "EN"}</button>
        <button className="rs-bell" title="Notifications"><Icon name="bell" /><Badge count={rv.totalActions} /></button>
        <button className="rs-user" onClick={() => { leave(); location.href = "/join"; }} title="Change role">
          <span className="rs-avatar" style={{ background: accent }}><Icon name="user" /></span>
          <span className="rs-who"><b>{ent?.name ?? seat}</b><span>{GROUP_LABEL[group]}</span></span>
        </button>
      </header>

      {/* Scenario bar */}
      <div className="rs-scenario">
        <p className="rs-storm"><b>Hurricane Delta-26</b> <span>(fictional storm)</span>{roundLabel && <span> · {roundLabel}</span>}{round && Number.isInteger(round.n) ? <span> · Advisory {round.n + 6}</span> : null}</p>
        <a className="rs-map" href="/"><Icon name="map" /> Map</a>
      </div>

      <div className="rs-illus">Illustrative scenario · fictional storm · no organization has committed to these figures</div>

      <div className="rs-main">
        {/* Sidebar (desktop) */}
        <nav className="rs-sidebar">
          {GROUPS.map((g) => {
            const list = mods.filter((m) => m.group === g.id);
            if (!list.length) return null;
            return (
              <div key={g.id} className="rs-navgrp">
                <h2>{g.label}</h2>
                <ul>
                  {list.map((m) => (
                    <li key={m.id}>
                      <a className={"rs-navlink" + (active === m.id ? " on" : "")} href={m.id === "home" ? "/role" : `/role/${m.id}`}
                        onClick={(e) => { e.preventDefault(); go(m.id); }}>
                        <Icon name={m.id} /><span>{m.name}</span><Badge count={rv.counts[m.id] ?? 0} />
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </nav>

        <main className="rs-body">{children}</main>
      </div>

      {/* Phone tab bar */}
      <nav className="rs-tabs">
        {tabIds.map((id) => {
          const m = mods.find((x) => x.id === id); if (!m) return null;
          return (
            <a key={id} className={"rs-tab" + (active === id ? " on" : "")} href={id === "home" ? "/role" : `/role/${id}`}
              onClick={(e) => { e.preventDefault(); go(id); }}>
              <span className="rs-tab-ic"><Icon name={id} /><Badge count={rv.counts[id] ?? 0} /></span>
              <span>{m.short}</span>
            </a>
          );
        })}
      </nav>
    </div>
  );
}

const GROUP_LABEL: Record<RoleGroup, string> = {
  government: "Government", company: "Company", retail_association: "Retail Association", ngo: "NGO", big_screen: "Big Screen",
};
