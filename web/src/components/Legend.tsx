import { ACTOR_COLOR } from "../colors";

export function Legend() {
  const items: [string, string][] = [
    ["Government", ACTOR_COLOR.GOV], ["NGOs", ACTOR_COLOR.NGO], ["Companies", ACTOR_COLOR.COMPANY],
  ];
  return (
    <div className="legend">
      <div style={{ display: "flex", gap: 12, flexWrap: "wrap", alignItems: "center" }}>
        {items.map(([label, color]) => (
          <span key={label} style={{ display: "inline-flex", alignItems: "center", gap: 5 }}>
            <span style={{ width: 10, height: 10, borderRadius: 999, background: color, display: "inline-block" }} /> {label}
          </span>
        ))}
        <span style={{ display: "inline-flex", alignItems: "center", gap: 5 }}>
          <span style={{ width: 10, height: 10, borderRadius: 999, border: "2px solid #EF4444", display: "inline-block" }} /> in impact zone
        </span>
        <span style={{ color: "var(--muted)" }}>· clusters below z7 · click a country or site for detail</span>
      </div>
    </div>
  );
}
