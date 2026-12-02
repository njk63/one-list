// Small stroke icons for the role-page nav and header (no external icon lib; keeps
// the app offline-safe). One 24×24 path set per module + header glyphs.
const P = (d: string) => (props: { className?: string }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={props.className} width="20" height="20" aria-hidden="true">{typeof d === "string" ? <path d={d} /> : d}</svg>
);

export const ICONS: Record<string, (p: { className?: string }) => JSX.Element> = {
  home: P("M3 11l9-8 9 8M5 10v10h5v-6h4v6h5V10"),
  forecast: P("M4 15a4 4 0 010-8 5 5 0 019.6-1.5A3.5 3.5 0 0118 15H6M8 19l-1 2M12 19l-1 2M16 19l-1 2"),
  needs: P("M9 11l3 3L22 4M21 12v7a2 2 0 01-2 2H5a2 2 0 01-2-2V5a2 2 0 012-2h11"),
  logistics: P("M1 3h13v10H1zM14 8h4l3 3v2h-7zM5.5 18a1.5 1.5 0 100-3 1.5 1.5 0 000 3zM17.5 18a1.5 1.5 0 100-3 1.5 1.5 0 000 3z"),
  permits: P("M9 12l2 2 4-4M7 3h10a2 2 0 012 2v14a2 2 0 01-2 2H7a2 2 0 01-2-2V5a2 2 0 012-2z"),
  requests: P("M21 11.5a8.4 8.4 0 01-9 8.4L3 21l1.1-3.3A8.4 8.4 0 1121 11.5z"),
  contacts: P("M16 21v-2a4 4 0 00-4-4H6a4 4 0 00-4 4v2M9 11a4 4 0 100-8 4 4 0 000 8zM22 21v-2a4 4 0 00-3-3.9"),
  map: P("M9 3L3 6v15l6-3 6 3 6-3V3l-6 3-6-3zM9 3v15M15 6v15"),
  bell: P("M18 8a6 6 0 10-12 0c0 7-3 9-3 9h18s-3-2-3-9M13.7 21a2 2 0 01-3.4 0"),
  user: P("M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2M12 11a4 4 0 100-8 4 4 0 000 8z"),
};

export function Icon({ name, className }: { name: string; className?: string }) {
  const C = ICONS[name] ?? ICONS.home;
  return <C className={className} />;
}
