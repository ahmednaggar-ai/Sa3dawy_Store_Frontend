// Data layer.
// - Shop products come from lib/catalog.json (imported from sa3dawystore.com by `npm run import`).
// - Showroom motorcycles come from lib/showroom.json (imported from sa3dawy.com/motorcycles by `npm run import:showroom`).
// Pages only use the functions below, so the JSON files can later be swapped for live API calls.

import catalog from "./catalog.json";
import showroom from "./showroom.json";

// Unsplash photo, capped at 2400px wide: Next's image optimizer downloads this once and resizes from it
export const unsplash = (id: string) => `https://images.unsplash.com/photo-${id}?w=2400&q=80&auto=format&fit=crop`;
const u = unsplash;

// Lifestyle photography for heroes and banners (free Unsplash licence).
export const IMAGES = {
  hero: u("1609630875171-b1321377ee65"),
  heroRider: u("1558980664-10e7170b5df9"),
  showroom: u("1770923898142-cffac04c2691"),
  lounge: u("1771402382481-de35db6c4159"),
  // real photo of the Sa3dawy showroom floor (from sa3dawy.com)
  garage: "https://assets.wuiltweb.com/233457/01212026171327697109378e65b.jpg",
  // hero background: rider on an open road
  heroBg: u("1558980664-10e7170b5df9"),
  riderGear: u("1611004061243-b8cd8c3fc7ba"),
  helmet: u("1611004061856-ccc3cbe944b2"),
  gloves: u("1792591965213-0df73aff658d"),
  brakes: u("1762012507780-060fe0bcc783"),
  apparel: u("1761747439833-9ab9e385dfc5"),
  accessories: u("1570103365800-63a54fd42d04"),
};

export const STORE = {
  name: "Sa3dawy Store",
  tagline: "All you need in motorcycles world in one place",
  address: "1st Region, Services Area, 5th Settlement, New Cairo",
  phones: ["01099464500", "01168825312"],
  socials: [
    { label: "Facebook", href: "https://www.facebook.com/sa3dawygarage/" },
    { label: "Instagram", href: "https://www.instagram.com/sa3dawy_garage/" },
    { label: "YouTube", href: "https://www.youtube.com/channel/UCKBwFqw-en3vBVLpiHPSz8w" },
  ],
};

export const slugify = (s: string) =>
  s.toLowerCase().replace(/&/g, " and ").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

// ---------- Shop catalogue ----------

export type ProductOption = { name: string; values: string[] };

export type Product = {
  slug: string;
  name: string;
  code?: string;
  group: string;
  category: string;
  vendor?: string;
  price: number;
  compareAt?: number;
  available: boolean;
  image: string;
  images: string[];
  options: ProductOption[];
  description: string;
  createdAt?: string;
};

export type Group = { key: string; label: string; categories: string[]; image: string; blurb: string };

const products = catalog.products as Product[];

const GROUP_META: Record<string, { image: string; blurb: string }> = {
  helmets: { image: IMAGES.helmet, blurb: "Full-face, modular and half-face helmets from the brands riders trust." },
  gear: { image: IMAGES.riderGear, blurb: "Jackets, gloves, boots and pants with certified armour." },
  parts: { image: IMAGES.brakes, blurb: "Exhausts, brakes, tyres, chains, oils and genuine OEM parts." },
  accessories: { image: IMAGES.accessories, blurb: "Intercoms, cameras, phone mounts, bags, covers and locks." },
  apparel: { image: IMAGES.apparel, blurb: "Hoodies, tees and caps for life off the bike." },
};

export const groups: Group[] = Object.entries(catalog.groups).map(([key, g]) => ({
  key,
  label: g.label,
  // only show categories that actually have products
  categories: g.categories.filter((c) => products.some((p) => p.group === key && p.category === c)),
  ...GROUP_META[key],
}));

export async function getGroup(key: string) {
  return groups.find((g) => g.key === key);
}

export async function getProducts(opts: { group?: string; category?: string; sort?: string; q?: string } = {}) {
  let list = products;
  if (opts.group) list = list.filter((p) => p.group === opts.group);
  if (opts.category) list = list.filter((p) => slugify(p.category) === opts.category);
  if (opts.q) {
    const q = opts.q.toLowerCase();
    list = list.filter((p) => [p.name, p.category, p.vendor ?? "", p.code ?? ""].some((f) => f.toLowerCase().includes(q)));
  }
  return sortProducts([...list], opts.sort);
}

export async function getProduct(slug: string) {
  return products.find((p) => p.slug === slug);
}

export async function getNewArrivals(n = 12) {
  return [...products]
    .filter((p) => p.available)
    .sort((a, b) => (b.createdAt ?? "").localeCompare(a.createdAt ?? ""))
    .slice(0, n);
}

export async function getOnSale(n = 12) {
  return products.filter((p) => p.compareAt && p.available).slice(0, n);
}

function sortProducts(list: Product[], sort?: string) {
  if (sort === "price-asc") return list.sort((a, b) => a.price - b.price);
  if (sort === "price-desc") return list.sort((a, b) => b.price - a.price);
  if (sort === "name") return list.sort((a, b) => a.name.localeCompare(b.name));
  if (sort === "new") return list.sort((a, b) => (b.createdAt ?? "").localeCompare(a.createdAt ?? ""));
  return list;
}

// ---------- Showroom (sa3dawy.com/motorcycles) ----------

export type Bike = {
  slug: string;
  source: string; // page path on sa3dawy.com
  name: string;
  category: string;
  make?: string;
  model?: string;
  year?: number;
  km?: string;
  specs: Record<string, string>;
  phones: string[];
  notes: string[];
  image: string;
  images: string[];
};

export type BikeCategory = { slug: string; name: string; bikes: string[]; image: string; count: number };

export const bikes = showroom.bikes as Bike[];

export const bikeCategories: BikeCategory[] = showroom.categories.map((c) => ({
  slug: c.slug,
  name: c.name,
  bikes: c.bikes,
  count: c.bikes.length,
  image: bikes.find((b) => b.slug === c.bikes[0])?.image ?? IMAGES.showroom,
}));

export async function getBikeCategories() {
  return bikeCategories;
}

export async function getBikeCategory(slug: string) {
  return bikeCategories.find((c) => c.slug === slug);
}

export async function getBikes(opts: { category?: string; sort?: string; q?: string } = {}) {
  let list = bikes;
  if (opts.category) list = list.filter((b) => b.category === opts.category);
  if (opts.q) {
    const q = opts.q.toLowerCase();
    list = list.filter((b) => [b.name, b.make ?? "", b.model ?? ""].some((f) => f.toLowerCase().includes(q)));
  }
  list = [...list];
  if (opts.sort === "year-desc") list.sort((a, b) => (b.year ?? 0) - (a.year ?? 0));
  if (opts.sort === "year-asc") list.sort((a, b) => (a.year ?? 0) - (b.year ?? 0));
  if (opts.sort === "name") list.sort((a, b) => a.name.localeCompare(b.name));
  return list;
}

export async function getBike(category: string, slug: string) {
  return bikes.find((b) => b.slug === slug && b.category === category);
}

export const bikeHref = (b: Pick<Bike, "category" | "slug">) => `/motorcycles/${b.category}/${b.slug}`;
