// Brands for the home page logo slider, built from the real data:
// - safety / parts brands: detected brands of the shop products (lib/catalog.json), most products first
// - motorcycle makes: the makes in the showroom (lib/showroom.json), most vehicles first
//
// Logos: put <slug>.svg or <slug>.png in public/brands/ and it is picked up automatically on the next
// build. Brands without a logo file are shown as a styled wordmark.
// (Server-only: reads the public/ folder.)

import fs from "node:fs";
import path from "node:path";
import catalog from "./catalog.json";
import showroom from "./showroom.json";

export type Brand = { slug: string; name: string; search?: string; logo?: string; w?: number; h?: number };
export type BrandRow = { title: string; brands: Brand[] };

const slug = (s: string) => s.toLowerCase().replace(/&/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

function withLogo(b: Brand): Brand {
  for (const ext of ["svg", "png", "webp"]) {
    const file = `/brands/${b.slug}.${ext}`;
    if (fs.existsSync(path.join(process.cwd(), "public", file))) return { ...b, logo: file };
  }
  return b;
}

// Vendor names that aren't brands (Shopify vendor field is sometimes a product type)
// (plus typos in the store's vendor field, e.g. "HOND")
const NOT_BRANDS = /horn|sa3dawy|saadawy|motorcycle|^hond$/i;

function productBrands(groupsWanted: string[]): Brand[] {
  const counts = new Map<string, { n: number; main: string; byGroup: Record<string, number> }>();
  for (const p of catalog.products as { vendor?: string; group: string }[]) {
    if (!p.vendor || NOT_BRANDS.test(p.vendor)) continue;
    const c = counts.get(p.vendor) ?? { n: 0, main: "", byGroup: {} };
    c.n++;
    c.byGroup[p.group] = (c.byGroup[p.group] ?? 0) + 1;
    counts.set(p.vendor, c);
  }
  return [...counts.entries()]
    .map(([name, c]) => ({ name, n: c.n, main: Object.entries(c.byGroup).sort((a, b) => b[1] - a[1])[0][0] }))
    .filter((x) => groupsWanted.includes(x.main))
    .sort((a, b) => b.n - a.n)
    .map((x) => withLogo({ slug: slug(x.name), name: x.name }));
}

// Showroom "make" values -> display name + search term that matches the showroom data
const MAKES: Record<string, { name: string; search: string } | null> = {
  HONDA: { name: "Honda", search: "Honda" },
  BMW: { name: "BMW", search: "BMW" },
  "HARLEY DAVIDSON": { name: "Harley-Davidson", search: "Harley" },
  HARLEY: { name: "Harley-Davidson", search: "Harley" },
  KAWASAKI: { name: "Kawasaki", search: "Kawasaki" },
  "CAN AM": { name: "Can-Am", search: "Can Am" },
  YAMAHA: { name: "Yamaha", search: "Yamaha" },
  INDIAN: { name: "Indian", search: "Indian" },
  SUZUKI: { name: "Suzuki", search: "Suzuki" },
  DUCATI: { name: "Ducati", search: "Ducati" },
  KTM: { name: "KTM", search: "KTM" },
  SEADOO: { name: "Sea-Doo", search: "Seadoo" },
  "QJ MOTOR": { name: "QJ Motor", search: "QJ Motor" },
  BENDA: { name: "Benda", search: "Benda" },
  "FOUR WINNS": { name: "Four Winns", search: "Four Winns" },
  RENAULT: { name: "Renault", search: "Renault" },
  AERO: null, // generic scooter listing, not a brand
  "ELECTRIC BUGGY": null,
};

function motorcycleBrands(): Brand[] {
  const counts = new Map<string, { n: number; search: string }>();
  for (const b of showroom.bikes as { make?: string }[]) {
    const m = MAKES[(b.make ?? "").toUpperCase().trim()];
    if (!m) continue;
    const c = counts.get(m.name) ?? { n: 0, search: m.search };
    c.n++;
    counts.set(m.name, c);
  }
  return [...counts.entries()]
    .sort((a, b) => b[1].n - a[1].n)
    .map(([name, c]) => withLogo({ slug: slug(name), name, search: c.search }));
}

export const BRAND_ROWS: BrandRow[] = [
  { title: "Helmets & Safety Gear", brands: productBrands(["helmets", "gear", "apparel"]) },
  { title: "Parts & Performance", brands: productBrands(["parts", "accessories"]) },
  { title: "Motorcycles", brands: motorcycleBrands() },
].filter((r) => r.brands.length > 0);
