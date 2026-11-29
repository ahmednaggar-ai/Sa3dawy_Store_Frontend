// Imports the motorcycle showroom (categories + bikes) from https://sa3dawy.com/motorcycles
// into lib/showroom.json.
//
//   node scripts/import-showroom.mjs           fetch any missing pages, then build
//   node scripts/import-showroom.mjs --build   only rebuild lib/showroom.json from data/raw/showroom
//
// The site is a Wuilt (Next.js) site: the menu tree "Motorcycles > category > bike page" and each
// page's content are embedded in the Next.js RSC payload, which is decoded here.

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const SITE = "https://sa3dawy.com";
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const RAW = path.join(ROOT, "data", "raw", "showroom");
const OUT = path.join(ROOT, "lib", "showroom.json");
const PAUSE_MS = 2500;
const UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36";

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const log = (...a) => console.log(new Date().toISOString().slice(11, 19), ...a);
const fileFor = (slug) => path.join(RAW, slug.replace(/[^a-z0-9-]+/gi, "_") + ".html");

export const slugify = (s) =>
  s.toLowerCase().replace(/&/g, " and ").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

async function fetchPage(slug) {
  const file = fileFor(slug);
  if (fs.existsSync(file)) return { html: fs.readFileSync(file, "utf8"), cached: true };
  for (let attempt = 1; attempt <= 6; attempt++) {
    const res = await fetch(`${SITE}/${encodeURI(slug)}`, { headers: { "User-Agent": UA, Accept: "text/html" } });
    if (res.ok) {
      const html = await res.text();
      fs.writeFileSync(file, html);
      return { html, cached: false };
    }
    log(`${res.status} /${slug} (try ${attempt}), waiting 60s`);
    await sleep(60_000);
  }
  throw new Error(`could not fetch /${slug}`);
}

// Concatenate the Next.js RSC flight chunks: self.__next_f.push([1,"..."])
function decodeRsc(html) {
  const re = /self\.__next_f\.push\(\[1,"((?:[^"\\]|\\.)*)"\]\)/g;
  let out = "";
  for (const m of html.matchAll(re)) out += JSON.parse('"' + m[1] + '"');
  return out;
}

// Extract the balanced JSON object that starts at s[i] === "{".
function objectAt(s, i) {
  let depth = 0, inStr = false, esc = false;
  for (let j = i; j < s.length; j++) {
    const c = s[j];
    if (inStr) {
      if (esc) esc = false;
      else if (c === "\\") esc = true;
      else if (c === '"') inStr = false;
      continue;
    }
    if (c === '"') inStr = true;
    else if (c === "{") depth++;
    else if (c === "}" && --depth === 0) return s.slice(i, j + 1);
  }
  return null;
}

function menuTree(rsc) {
  let best = null;
  let idx = -1;
  while ((idx = rsc.indexOf('"path":"motorcycles"', idx + 1)) !== -1) {
    const txt = objectAt(rsc, rsc.lastIndexOf("{", idx));
    try {
      const o = JSON.parse(txt);
      if (o.children && (!best || o.children.length > best.children.length)) best = o;
    } catch {}
  }
  if (!best) throw new Error("motorcycles menu not found");
  return best.children.map((c) => ({
    source: c.slug,
    name: c.name,
    bikes: (c.children ?? []).map((b) => ({ source: b.slug, name: b.name })),
  }));
}

const textOf = (html) =>
  html
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<\/(p|h\d|li|div)>/gi, "\n")
    .replace(/<[^>]+>/g, "")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&#x27;|&#39;/g, "'")
    .replace(/[ \t]+/g, " ")
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean);

const IMG_RE = /https:\/\/assets\.wuilt(?:web|site)\.com\/233457\/[A-Za-z0-9_.-]+\.(?:jpe?g|png|webp)/g;

function parseBike(rsc, chromeImages, html = "") {
  // All TEXT blocks on the page, in order
  const texts = [];
  const re = /"type":"TEXT","value":"((?:[^"\\]|\\.)*)"/g;
  for (const m of rsc.matchAll(re)) texts.push(JSON.parse('"' + m[1] + '"'));

  // The details block is the one with "MAKE:" / "MODEL" / "YEAR" lines
  const detailsHtml = texts.find((t) => /MAKE\s*:|MODEL\s*:|YEAR\s*:/i.test(t)) ?? "";
  const lines = textOf(detailsHtml);
  const specs = {};
  const phones = [];
  const notes = [];
  for (const l of lines) {
    const kv = l.match(/^([A-Za-z][A-Za-z .\/()-]{0,30}?)\s*:\s*(.+)$/);
    if (/^0\d{9,10}$/.test(l.replace(/\s/g, ""))) phones.push(l.replace(/\s/g, ""));
    else if (kv) specs[kv[1].trim().toUpperCase()] = kv[2].trim();
    else if (!/^phone$/i.test(l)) notes.push(l);
  }

  // Gallery: page images minus the ones that appear on every page (logo, header, footer).
  // Some pages only have their gallery in the server-rendered HTML, others only in the RSC data.
  const found = [...(rsc.match(IMG_RE) ?? []), ...(html.match(IMG_RE) ?? [])];
  const images = [...new Set(found.map((u) => u.replace("wuiltsite.com", "wuiltweb.com")))]
    .filter((u) => !chromeImages.has(u) && !/logo/i.test(u));

  return { specs, phones, notes, images };
}

function build() {
  const tree = JSON.parse(fs.readFileSync(path.join(RAW, "tree.json"), "utf8"));
  const chrome = new Set(JSON.parse(fs.readFileSync(path.join(RAW, "chrome-images.json"), "utf8")));
  const categories = [];
  const bikes = [];
  const seen = new Set();
  for (const c of tree) {
    const cat = { slug: slugify(c.source), name: titleCase(c.name), source: c.source, bikes: [] };
    for (const b of c.bikes) {
      const file = fileFor(b.source);
      if (!fs.existsSync(file)) continue;
      const html = fs.readFileSync(file, "utf8");
      const parsed = parseBike(decodeRsc(html), chrome, html);
      if (!parsed.images.length) continue;
      let slug = slugify(b.source);
      // the source site has a few duplicate listings: keep both but give them unique slugs
      while (seen.has(slug)) slug += "-2";
      seen.add(slug);
      const s = parsed.specs;
      bikes.push({
        slug,
        source: b.source,
        name: cleanName(b.name),
        category: cat.slug,
        // fall back to the page name ("HARLEY DAVIDSON ROOD KING 2020 - BROWN") when the details block is missing
        make: s.MAKE ?? b.name.trim().split(/\s+/)[0],
        model: s.MODEL,
        year: Number((s.YEAR ?? b.name).match(/\b(19|20)\d{2}\b/)?.[0]) || undefined,
        km: s.KM ?? s.MILEAGE,
        specs: Object.fromEntries(Object.entries(s).filter(([k]) => !["MAKE", "MODEL", "YEAR", "KM", "MILEAGE"].includes(k))),
        phones: parsed.phones,
        notes: parsed.notes,
        image: parsed.images[0],
        images: parsed.images,
      });
      cat.bikes.push(slug);
    }
    if (cat.bikes.length) categories.push(cat);
  }
  fs.writeFileSync(OUT, JSON.stringify({ importedAt: new Date().toISOString(), categories, bikes }, null, 1));
  log(`built ${OUT}: ${categories.length} categories, ${bikes.length} bikes`);
}

function titleCase(s) {
  return s.toLowerCase().replace(/\b[a-z]/g, (c) => c.toUpperCase()).replace(/\s+/g, " ").trim();
}
function cleanName(s) {
  // "HONDA HORNET BLACK - 2011" -> "Honda Hornet Black - 2011", keep acronyms like BMW/KTM/QJ/CE
  const keep = new Set(["BMW", "KTM", "QJ", "CE", "HP4", "SRV", "RKO", "SSR", "SX-F", "DS", "X3", "R1M", "H2", "H2SXSE", "NC700", "VTX1300", "CB1000R", "CBR600RR", "CBR250", "ZX6R", "ZX10R", "Z1000", "S1000RR", "M1000RR", "K", "B", "GT", "SL222", "F3", "F3S"]);
  return s
    .replace(/\s+/g, " ")
    .trim()
    .split(" ")
    .map((w) => (keep.has(w.toUpperCase()) ? w.toUpperCase() : w.charAt(0) + w.slice(1).toLowerCase()))
    .join(" ")
    .replace(/\s*-\s*/g, " - ")
    .replace(/&/g, " & ")
    .replace(/\s+/g, " ");
}

fs.mkdirSync(RAW, { recursive: true });
if (!process.argv.includes("--build")) {
  const { html } = await fetchPage("motorcycles");
  const rsc = decodeRsc(html);
  const tree = menuTree(rsc);
  fs.writeFileSync(path.join(RAW, "tree.json"), JSON.stringify(tree, null, 1));
  fs.writeFileSync(path.join(RAW, "chrome-images.json"), JSON.stringify([...new Set(rsc.match(IMG_RE) ?? [])].map((u) => u.replace("wuiltsite.com", "wuiltweb.com"))));
  const all = tree.flatMap((c) => c.bikes);
  log(`${tree.length} categories, ${all.length} bikes`);
  for (const b of all) {
    const { cached } = await fetchPage(b.source);
    if (!cached) {
      log(`ok /${b.source}`);
      await sleep(PAUSE_MS);
    }
  }
}
build();
