// Brand normalization for OSM-fetched stores (M1 gap 2). Maps a raw OSM name to a
// canonical owner + banner, splits distribution centers (CEDIs) from retail
// stores, and drops false positives — notably "Paiz" as a Nicaraguan surname
// ("American Paiz", "Moto Repuestos Paiz", "Tienda Chow Paiz"), which is not the
// Walmart Centroamérica banner. Deterministic; used at ingest in build-baseline.
import type { SiteKind } from "@one-list/shared";

const WALMART = "Walmart de México y Centroamérica";
const HOMEDEPOT = "Home Depot Mexico";

// A distribution center / CEDI, not a retail store.
function isDC(name: string): boolean {
  return /\bcedi(s)?\b|centro de distribuci|distribution cent|\bdc\b/i.test(name);
}

export interface StoreClass { keep: boolean; owner: string; banner: string; kind: SiteKind; }

const DROP: StoreClass = { keep: false, owner: "", banner: "", kind: "store" };

// Walmart Centroamérica / México banners, most specific first.
const WALMART_BANNERS: { re: RegExp; banner: string }[] = [
  { re: /sam'?s\s*club/i, banner: "Sam's Club" },
  { re: /bodega\s*aurrer/i, banner: "Bodega Aurrera" },
  { re: /walmart\s*express/i, banner: "Walmart Express" },
  { re: /walmart/i, banner: "Walmart" },
  { re: /superama/i, banner: "Superama" },
  { re: /maxi[\s-]*despensa/i, banner: "Maxi Despensa" },
  { re: /maxi[\s-]*pal[ií]/i, banner: "Maxi Palí" },
  { re: /despensa de don juan/i, banner: "La Despensa de Don Juan" },
  { re: /despensa\s*familiar/i, banner: "Despensa Familiar" },
  // Unicode letter boundaries, not \b: \b treats the accented "í" as a non-word
  // char and breaks on "Palí", so use lookarounds for "not a letter" (\p{L}).
  { re: /(?<!\p{L})pal[ií](?!\p{L})/iu, banner: "Palí" },
  // Paiz only as the Walmart banner: the name leads with Paiz or a supermarket
  // qualifier ("Hiper/Super/Supermercados/Walmart Paiz"). Surname cases
  // ("American Paiz", "Moto Repuestos Paiz", "Tienda Chow Paiz") are dropped.
  { re: /^(hiper\s*paiz|hiperpaiz|super\s*paiz|supermercados?\s+paiz|walmart\s+paiz|paiz)(?!\p{L})/iu, banner: "Paiz" },
];

export function classifyStore(name: string, brand?: string): StoreClass {
  const hay = `${brand ?? ""} ${name}`.trim();
  if (/home\s*depot/i.test(hay)) {
    return { keep: true, owner: HOMEDEPOT, banner: "Home Depot", kind: isDC(name) ? "dc" : "store" };
  }
  for (const b of WALMART_BANNERS) {
    // Banner regexes match against the raw name so leading-anchored rules (Paiz) work.
    if (b.re.test(name) || b.re.test(hay)) {
      return { keep: true, owner: `${WALMART} · ${b.banner}`, banner: b.banner, kind: isDC(name) ? "dc" : "store" };
    }
  }
  return DROP; // unrecognized — false positive, drop it
}
