import Image from "next/image";
import Link from "next/link";
import HeroBackground, { type BgSlide } from "./HeroBackground";
import { BRAND_ROWS } from "@/lib/brands";
import { IMAGES, bikeCategories, bikes, getProducts } from "@/lib/data";

const fmt = (n: number) => n.toLocaleString("en-US");
const u = (id: string) => `https://images.unsplash.com/photo-${id}`;

// Background slideshow: riding lifestyle photos (free Unsplash licence).
// position = which part of the photo stays in view (the left side is covered by the text).
const BACKGROUND: BgSlide[] = [
  { src: IMAGES.heroBg, position: "70% 40%" }, // rider on an open road
  { src: u("1611004061243-b8cd8c3fc7ba"), position: "60% 25%" }, // one-piece leather race suit
  { src: u("1787852984663-21e38ad3f247"), position: "65% 35%" }, // hoodie + gloves next to a red sportbike
  { src: u("1787832285754-14bec8337be0"), position: "75% 45%" }, // matte helmet in front of graffiti
  { src: u("1653725565489-dfddc2b4cbf0"), position: "60% 55%" }, // rider in a red jacket with her bike
  { src: u("1611004060674-7e8864bcb4e4"), position: "70% 40%" }, // AGV helmet close-up
];

function Arrow({ className = "" }: { className?: string }) {
  return (
    <svg className={className} width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
      <path d="M5 12h14M13 6l6 6-6 6" />
    </svg>
  );
}

type Panel = { n: string; href: string; img: string; alt: string; title: string; meta: string };

function PhotoPanel({ p, className = "" }: { p: Panel; className?: string }) {
  return (
    <Link href={p.href} className={`group flex flex-col ${className}`}>
      <div className="relative flex-1 overflow-hidden ring-1 ring-white/15">
        <Image
          src={p.img}
          alt={p.alt}
          fill
          priority
          sizes="(max-width: 1024px) 50vw, 26vw"
          className="object-cover transition duration-700 ease-out group-hover:scale-[1.04]"
        />
        <div className="absolute inset-0 bg-black/10 transition group-hover:bg-transparent" />
      </div>
      <div className="flex items-start justify-between gap-3 border-b border-white/20 py-3">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-white/50">{p.n}</p>
          <p className="font-heading text-2xl font-bold uppercase leading-tight sm:text-[28px]">{p.title}</p>
          <p className="text-xs text-white/60 sm:text-sm">{p.meta}</p>
        </div>
        <Arrow className="mt-6 shrink-0 text-white/60 transition group-hover:translate-x-1 group-hover:text-brand" />
      </div>
    </Link>
  );
}

// Home hero: a moving background of riding photos, with one picture for each side of the business
// (the showroom, and the helmets/gear/parts store).
export default async function Hero() {
  const [all, helmets, gear, parts] = await Promise.all([
    getProducts(),
    getProducts({ group: "helmets" }),
    getProducts({ group: "gear" }),
    getProducts({ group: "parts" }),
  ]);
  const brandCount = new Set(BRAND_ROWS.flatMap((r) => r.brands.map((b) => b.slug))).size;
  const showroomBike = bikes.find((b) => b.slug.startsWith("bmw-m1000rr")) ?? bikes[0];

  const panels: Panel[] = [
    {
      n: "01 / Showroom",
      href: "/motorcycles",
      img: showroomBike.image,
      alt: `${showroomBike.name} in the Sa3dawy showroom`,
      title: "Motorcycles",
      meta: `${bikes.length} vehicles in ${bikeCategories.length} categories`,
    },
    {
      n: "02 / Store",
      href: "/shop/helmets",
      img: IMAGES.helmet,
      alt: "Rider wearing a full-face helmet and riding jacket",
      title: "Helmets, Gear & Parts",
      meta: `${fmt(helmets.length)} helmets · ${fmt(gear.length)} gear · ${fmt(parts.length)} parts`,
    },
  ];

  return (
    <section className="relative isolate overflow-hidden bg-ink text-white">
      {/* moving background photos + dark overlays so the text stays readable */}
      <HeroBackground slides={BACKGROUND} interval={6000} />
      <div aria-hidden className="absolute inset-0 -z-10 bg-gradient-to-r from-black via-black/80 to-black/35" />
      <div aria-hidden className="absolute inset-x-0 bottom-0 -z-10 h-40 bg-gradient-to-t from-black/80 to-transparent" />

      <div className="mx-auto grid max-w-site items-end gap-12 px-[var(--pad)] pb-16 pt-16 lg:min-h-[calc(100svh-var(--header-h))] lg:grid-cols-12 lg:gap-14 lg:pb-24 lg:pt-24">
        {/* ---------- copy ---------- */}
        <div className="lg:col-span-5 lg:self-center">
          <p className="flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.22em] text-white/70">
            <span className="h-px w-10 bg-brand" />
            Sa3dawy Garage, New Cairo
          </p>

          <h1 className="mt-6 font-heading text-[56px] font-extrabold uppercase leading-[0.92] sm:text-7xl xl:text-[88px]">
            Motorcycles,
            <br />
            gear &amp; parts
            <span className="mt-3 block text-[0.5em] font-semibold leading-none tracking-wide text-white/75">under one roof</span>
          </h1>

          <p className="mt-7 max-w-md text-base leading-relaxed text-white/75">
            Pick your next bike from our showroom, kit yourself out with helmets and riding gear, and let our garage fit
            the parts. Cash on delivery all over Egypt.
          </p>

          <div className="mt-9 flex flex-wrap gap-3">
            <Link
              href="/motorcycles"
              className="group inline-flex h-13 items-center gap-3 bg-brand px-7 font-heading text-lg font-bold uppercase tracking-[0.08em] transition hover:bg-brand-dark"
            >
              Visit the Showroom
              <Arrow className="transition group-hover:translate-x-1" />
            </Link>
            <Link
              href="/shop/helmets"
              className="inline-flex h-13 items-center border border-white/60 px-7 font-heading text-lg font-bold uppercase tracking-[0.08em] transition hover:border-white hover:bg-white hover:text-ink"
            >
              Shop the Store
            </Link>
          </div>

          <p className="mt-10 flex flex-wrap gap-x-6 gap-y-2 text-sm text-white/60">
            <span>
              <strong className="font-heading text-xl text-white">{bikes.length}</strong> bikes in stock
            </span>
            <span>
              <strong className="font-heading text-xl text-white">{fmt(all.length)}</strong> products
            </span>
            <span>
              <strong className="font-heading text-xl text-white">{brandCount}</strong> brands
            </span>
          </p>
        </div>

        {/* ---------- the two sides of the business ---------- */}
        <div className="grid h-[380px] grid-cols-2 gap-4 sm:h-[480px] sm:gap-5 lg:col-span-7 lg:h-[600px]">
          <PhotoPanel p={panels[0]} />
          <PhotoPanel p={panels[1]} className="lg:pt-16" />
        </div>
      </div>
    </section>
  );
}
