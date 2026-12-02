// Shared "fire one of my entity's actions" hook for the role module pages. Every
// action goes through playerAct, so the server re-checks the seat + actor and the
// result shows on the map, projector, list, and log at once.
import { useState } from "react";
import { useGame } from "../game/gameStore";

export function useRoleAction() {
  const { playerAct } = useGame();
  const [msg, setMsg] = useState("");
  const fire = async (type: string, payload?: any, label?: string) => {
    if (type === "_goto") { location.href = `/role/${payload.module}`; return; }
    const r = await playerAct(type, payload);
    setMsg(r.ok ? `✓ ${label ?? type}` : `✗ ${label ?? type}: ${r.reason ?? "rejected"}`);
    return r;
  };
  const banner = msg ? <div className={"home-msg " + (msg.startsWith("✓") ? "ok" : "bad")}>{msg}</div> : null;
  return { fire, banner };
}
