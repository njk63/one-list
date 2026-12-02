// Puente's bridge logo mark (from the demo's icon.svg). Self-contained — a slate
// rounded square with a white bridge — so it reads on any background (projector
// brand panel, role-page header, Explore brand). Size via the `size` prop.
export function BridgeLogo({ size = 28, bg = "#334155" }: { size?: number; bg?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true" style={{ display: "block", borderRadius: size * 0.22 }}>
      <rect width="64" height="64" rx="14" fill={bg} />
      <path d="M10 42c6-14 14-20 22-20s16 6 22 20" fill="none" stroke="#fff" strokeWidth="5" strokeLinecap="round" />
      <path d="M8 44h48" stroke="#fff" strokeWidth="5" strokeLinecap="round" />
      <path d="M22 44V32M32 44V28M42 44V32" stroke="#fff" strokeWidth="3.5" strokeLinecap="round" />
    </svg>
  );
}
