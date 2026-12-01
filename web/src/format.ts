// One shared formatter for game time (R12). Game-time advances in fractional
// steps (rate/60 per tick), so hMinus carries floating-point noise; every place
// that shows game time rounds to whole hours through here. "H-7", "H0", "H+2".
export function fmtH(hMinus: number): string {
  const h = Math.round(hMinus);
  return "H" + (h > 0 ? "+" : "") + h;
}
