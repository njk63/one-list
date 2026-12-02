// "Needs your action" rows, shared by Home and every module page. Each row is one
// open record for this entity with its source, deadline/default, and one engine
// action per button (fired via playerAct). Same component everywhere so the action
// logic (actionItems) and the look stay in one place.
import { useRoleAction } from "./useRoleAction";
import { useT } from "../i18n";
import { MODULE_BY_ID } from "./modules";
import type { ActionItem } from "./data";

const SOURCE_LABEL: Record<string, string> = { entity: "from a partner", ai: "AI layer", platform: "the platform", platform_raised: "Raised by the platform" };

export function ActionRows({ items, showModule = true }: { items: ActionItem[]; showModule?: boolean }) {
  const { fire, banner } = useRoleAction();
  const { t } = useT();
  if (!items.length) return <p className="rs-note">{t("You're clear here for now. New items appear as the storm advances.")}</p>;
  return (
    <>
      {banner}
      <div className="home-actions">
        {items.map((it) => (
          <div key={it.id} className="home-action">
            <div className="ha-main">
              <div className="ha-title">{it.title}</div>
              <div className="ha-tags">
                <span className="ha-tag">{t(SOURCE_LABEL[it.source])}{it.from ? `: ${it.from}` : ""}</span>
                {it.deadline && <span className="ha-tag">{it.deadline}</span>}
                {showModule && <span className="ha-tag">{t(MODULE_BY_ID[it.module].name)}</span>}
              </div>
            </div>
            <div className="ha-btns">
              {it.actions.length === 0 && <span className="rs-note">{t("waiting")}</span>}
              {it.actions.map((a, i) => (
                <button key={i} className={"btn " + (a.variant === "ghost" ? "ghost" : a.variant === "danger" ? "danger" : "")}
                  onClick={() => fire(a.type, a.payload, a.label)}>{t(a.label)}</button>
              ))}
            </div>
          </div>
        ))}
      </div>
    </>
  );
}
