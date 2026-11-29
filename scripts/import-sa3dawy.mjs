// Imports the product catalogue from the live Sa3dawy Shopify store into lib/catalog.json.
//
//   node scripts/import-sa3dawy.mjs           fetch any missing collections, then build
//   node scripts/import-sa3dawy.mjs --build   only rebuild lib/catalog.json from data/raw
//
// The store rate-limits hard (429 / 403 bot check), so this fetches one collection at a
// time with long pauses and saves each response to data/raw/ so it can resume.
// Delete data/raw/<collection>.json to re-download that collection.

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const STORE = "https://sa3dawystore.com";
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const RAW = path.join(ROOT, "data", "raw");
const OUT = path.join(ROOT, "lib", "catalog.json");
const PAUSE_MS = 70_000;
const BLOCKED_PAUSE_MS = 300_000;
const MAX_TRIES = 8;

// group -> { label, collections: { shopifyHandle: category label } }
export const GROUPS = {
  helmets: {
    label: "Helmets",
    collections: { "full-face": "Full Face", "modular-helmets": "Modular", "half-face": "Half Face", "helmet-visor": "Visors" },
  },
  gear: {
    label: "Safety Gear",
    collections: {
      "safety-jackets": "Jackets",
      "safety-gloves": "Gloves",
      "safety-boots": "Boots",
      "safety-pants": "Pants",
    },
  },
  parts: {
    label: "Parts",
    collections: {
      "slip-on": "Exhaust",
      "full-system": "Exhaust",
      brakes: "Brakes",
      tires: "Tyres",
      "sprockets-chains": "Chains & Sprockets",
      "engine-oil": "Engine Oil",
      "oil-filters": "Filters",
      "air-filter": "Filters",
      "spark-plugs": "Spark Plugs",
      "batteries-electrical": "Electrical",
      "frame-sliders": "Frame Sliders",
      levers: "Levers & Controls",
      mirrors: "Mirrors",
      "oem-parts": "OEM Parts",
    },
  },
  accessories: {
    label: "Accessories",
    collections: {
      "bluetooth-communicators-intercoms": "Intercoms",
      "riding-cameras": "Cameras",
      "phone-mounts": "Phone Mounts",
      "tank-bags": "Bags",
      "back-bag": "Bags",
      "motorcycle-cover": "Covers",
      "locks-keys": "Locks",
    },
  },
  apparel: {
    label: "Apparel",
    collections: { hoodies: "Hoodies", "t-shirt": "T-Shirts", hats: "Hats" },
  },
};

const UA =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36";
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const log = (...a) => console.log(new Date().toISOString().slice(11, 19), ...a);

async function fetchCollection(handle) {
  const file = path.join(RAW, `${handle}.json`);
  if (fs.existsSync(file)) return false;
  for (let attempt = 1; attempt <= MAX_TRIES; attempt++) {
    const res = await fetch(`${STORE}/collections/${handle}/products.json?limit=250`, {
      headers: { "User-Agent": UA, Accept: "application/json" },
    });
    if (res.ok) {
      const json = await res.json();
      fs.writeFileSync(file, JSON.stringify(json));
      log(`ok   ${handle}: ${json.products?.length ?? 0} products`);
      return true;
    }
    const wait = res.status === 429 ? PAUSE_MS : BLOCKED_PAUSE_MS;
    log(`${res.status} ${handle} (try ${attempt}/${MAX_TRIES}), waiting ${wait / 1000}s`);
    await sleep(wait);
  }
  log(`FAIL ${handle}: giving up for now (rerun later to resume)`);
  return true;
}

const stripHtml = (html = "") =>
  html
    .replace(/<style[\s\S]*?<\/style>|<script[\s\S]*?<\/script>/gi, "")
    .replace(/<br\s*\/?>|<\/p>|<\/li>|<\/h\d>/gi, "\n")
    .replace(/<[^>]+>/g, "")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&rsquo;/g, "'")
    .replace(/[ \t]+/g, " ")
    .replace(/\n\s*\n+/g, "\n")
    .trim();

// Pulls the store's product code out of titles like "... CODE:2510274", "... CO : 454832",
// "... co:455660 size m", "... code :691" and returns a clean name.
const CODE_RE = /\s*[-|]?\s*\b(?:CODE|COD|CO|C0)\s*[:.]\s*(\d{3,})/i;
function splitCode(title) {
  const m = title.match(CODE_RE);
  if (!m) return { name: title.trim(), code: undefined };
  const name = (title.slice(0, m.index) + " " + title.slice(m.index + m[0].length)).replace(/\s{2,}/g, " ").trim();
  return { name, code: m[1] };
}

// Every product's Shopify vendor is the store itself, so detect the real brand from the title.
const BRANDS = ["Ruroc", "Nexx", "AGV", "HJC", "Alpinestars", "Shoei", "Arai", "LS2", "Shark", "ICON", "MT", "Nolan", "Bell",
  "KYT", "Axor", "Airoh", "Scorpion", "Dainese", "REV'IT", "Furygan", "Spidi", "TCX", "Sidi", "Forma", "Fox", "Klim", "Held",
  "Knox", "Akrapovic", "Yoshimura", "SC-Project", "Arrow", "Termignoni", "Leovince", "Austin Racing", "R&G", "T-REX", "Puig",
  "Rizoma", "Brembo", "EBC", "Galfer", "Michelin", "Pirelli", "Metzeler", "Bridgestone", "Dunlop", "Maxxis", "Continental",
  "CEAT", "Motul", "Liqui Moly", "Castrol", "Shell", "K&N", "BMC", "NGK", "Denso", "DID", "RK", "JT", "Regina", "Yuasa",
  "Cardo", "Sena", "GoPro", "Insta360", "Quad Lock", "SP Connect", "Oxford", "Kriega", "Givi", "Kappa", "Ogio", "Xiaomi"];
const escapeRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const BRAND_RE = new RegExp("^(" + BRANDS.map(escapeRe).join("|") + ")(?![a-z0-9])", "i");
function detectBrand(name, vendor) {
  if (vendor && !/sa3dawy|saadawy/i.test(vendor)) return vendor;
  const m = name.match(BRAND_RE);
  return m ? BRANDS.find((b) => b.toLowerCase() === m[1].toLowerCase()) : undefined;
}

const sameText = (a, b) => a.replace(/\s+/g, " ").trim().toLowerCase() === b.replace(/\s+/g, " ").trim().toLowerCase();

function build() {
  const byHandle = new Map();
  for (const [group, g] of Object.entries(GROUPS)) {
    for (const [handle, category] of Object.entries(g.collections)) {
      const file = path.join(RAW, `${handle}.json`);
      if (!fs.existsSync(file)) continue;
      const { products = [] } = JSON.parse(fs.readFileSync(file, "utf8"));
      for (const p of products) {
        if (byHandle.has(p.handle) || !p.images?.length) continue;
        const variants = p.variants ?? [];
        const avail = variants.filter((v) => v.available !== false);
        const v0 = avail[0] ?? variants[0];
        if (!v0) continue;
        const options = (p.options ?? [])
          .filter((o) => o.name !== "Title" && o.values?.length > 1)
          .map((o) => ({ name: o.name, values: o.values }));
        const price = Number(v0.price);
        const compare = Number(v0.compare_at_price) || undefined;
        const { name, code } = splitCode(p.title.replace(/^copy of /i, ""));
        const description = stripHtml(p.body_html).slice(0, 1200);
        byHandle.set(p.handle, {
          slug: p.handle,
          name,
          code,
          group,
          category,
          vendor: detectBrand(name, p.vendor),
          price,
          compareAt: compare && compare > price ? compare : undefined,
          available: avail.length > 0,
          image: p.images[0].src,
          images: p.images.slice(0, 5).map((i) => i.src),
          options,
          description: sameText(description, p.title) ? "" : description,
          createdAt: p.created_at,
        });
      }
    }
  }
  // in-stock products first, keeping the store's own order otherwise
  const products = [...byHandle.values()].sort((a, b) => Number(b.available) - Number(a.available));
  const groups = Object.fromEntries(
    Object.entries(GROUPS).map(([k, g]) => [k, { label: g.label, categories: [...new Set(Object.values(g.collections))] }]),
  );
  fs.writeFileSync(OUT, JSON.stringify({ importedAt: new Date().toISOString(), groups, products }, null, 1));
  log(`built ${OUT}: ${products.length} products`);
}

fs.mkdirSync(RAW, { recursive: true });
if (!process.argv.includes("--build")) {
  const handles = Object.values(GROUPS).flatMap((g) => Object.keys(g.collections));
  for (const h of handles) {
    if (await fetchCollection(h)) {
      build(); // rebuild as we go so the site picks up data early
      await sleep(PAUSE_MS);
    }
  }
}
build();
