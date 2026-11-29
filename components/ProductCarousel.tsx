"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useCart } from "./CartProvider";
import { formatPrice } from "@/lib/format";

export type CarouselItem = {
  slug: string;
  name: string;
  brand: string;
  group: string; // "helmets" | "gear" | "parts" ... (used by the tabs)
  price: number;
  compareAt?: number;
  image: string;
  image2?: string;
  badge?: string;
  hasOptions: boolean; // sizes / colours to choose on the product page
};

type Props = {
  eyebrow: string;
  title: string;
  intro: string;
  items: CarouselItem[];
  tabs?: { key: string; label: string }[]; // filter by item.group; "all" is added automatically
  href?: string;
  variant?: "light" | "dark";
  interval?: number; // autoplay step in ms
};

const RESUME_AFTER = 6000; // ms of no interaction before autoplay continues
const GAP = 16; // px, matches gap-4

const Icon = {
  left: <path d="M15 5l-7 7 7 7" />,
  right: <path d="M9 5l7 7-7 7" />,
  plus: <path d="M12 5v14M5 12h14" />,
  check: <path d="M5 12.5l4.5 4.5L19 7.5" />,
  arrow: <path d="M5 12h14M13 6l6 6-6 6" />,
};
function Svg({ d, size = 18 }: { d: keyof typeof Icon; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
      {Icon[d]}
    </svg>
  );
}

// ---------------- card ----------------
function Card({ p }: { p: CarouselItem }) {
  const { add } = useCart();
  const [added, setAdded] = useState(false);
  const off = p.compareAt ? Math.round((1 - p.price / p.compareAt) * 100) : 0;

  return (
    <article className="group/card relative flex h-full select-none flex-col overflow-hidden rounded-[6px] bg-[#f2f2f0] text-ink transition duration-300 hover:-translate-y-1 hover:shadow-[0_18px_40px_-18px_rgba(0,0,0,0.35)]">
      <Link href={`/product/${p.slug}`} draggable={false} className="absolute inset-0 z-10" aria-label={p.name} />

      {/* top row */}
      <div className="relative z-0 flex items-start justify-between gap-2 px-4 pt-4">
        <span className="truncate text-[11px] font-bold uppercase tracking-[0.16em] text-ink/60">{p.brand}</span>
        <span className="flex shrink-0 gap-1.5">
          {p.badge && <span className="rounded-full bg-white px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.12em] text-ink">{p.badge}</span>}
          {off > 0 && <span className="rounded-full bg-brand px-2.5 py-1 text-[11px] font-bold text-white">-{off}%</span>}
        </span>
      </div>

      {/* photo: the white product backgrounds melt into the grey tile (mix-blend-multiply) */}
      <div className="relative mx-4 mt-2 aspect-square">
        <Image
          src={p.image}
          alt=""
          fill
          draggable={false}
          sizes="(max-width: 640px) 260px, 320px"
          className={`object-contain mix-blend-multiply transition duration-500 ease-out group-hover/card:scale-[1.06] ${p.image2 ? "group-hover/card:opacity-0" : ""}`}
        />
        {p.image2 && (
          <Image
            src={p.image2}
            alt=""
            fill
            draggable={false}
            sizes="(max-width: 640px) 260px, 320px"
            className="object-contain opacity-0 mix-blend-multiply transition duration-500 ease-out group-hover/card:scale-[1.06] group-hover/card:opacity-100"
          />
        )}
      </div>

      {/* name + price + quick add */}
      <div className="mt-auto flex items-end justify-between gap-3 px-4 pb-4 pt-3">
        <div className="min-w-0">
          <h3 className="line-clamp-2 min-h-[2.5em] text-[14px] font-medium leading-tight">{p.name}</h3>
          <p className="mt-2 flex flex-wrap items-baseline gap-x-2">
            <span className={`font-heading text-[22px] font-bold leading-none ${off > 0 ? "text-brand" : ""}`}>{formatPrice(p.price)}</span>
            {p.compareAt && <s className="text-[13px] text-ink/45">{formatPrice(p.compareAt)}</s>}
          </p>
        </div>

        {p.hasOptions ? (
          <Link
            href={`/product/${p.slug}`}
            draggable={false}
            aria-label={`Choose options for ${p.name}`}
            title="Choose options"
            className="relative z-20 grid size-11 shrink-0 place-items-center rounded-full border border-ink/20 bg-white transition hover:border-ink hover:bg-ink hover:text-white"
          >
            <Svg d="arrow" />
          </Link>
        ) : (
          <button
            type="button"
            aria-label={`Add ${p.name} to cart`}
            title="Add to cart"
            onClick={() => {
              add({ slug: p.slug, name: p.name, price: p.price, image: p.image });
              setAdded(true);
              setTimeout(() => setAdded(false), 1600);
            }}
            className={`relative z-20 grid size-11 shrink-0 place-items-center rounded-full text-white transition ${
              added ? "bg-emerald-600" : "bg-ink hover:bg-brand"
            }`}
          >
            <Svg d={added ? "check" : "plus"} />
          </button>
        )}
      </div>
    </article>
  );
}

// ---------------- slider ----------------
// Intro panel on the left; the track runs to the right edge of the screen. Drag with the mouse (with momentum),
// swipe on touch, arrow buttons, a live counter, and a slow autoplay that pauses while the user interacts.
export default function ProductCarousel({ eyebrow, title, intro, items, tabs, href, variant = "light", interval = 3800 }: Props) {
  const dark = variant === "dark";
  const track = useRef<HTMLDivElement>(null);
  const drag = useRef({ active: false, moved: false, startX: 0, startScroll: 0, lastX: 0, lastT: 0, v: 0 });
  const resumeAt = useRef(0);
  const hovering = useRef(false);
  const [tab, setTab] = useState("all");
  const [pos, setPos] = useState({ current: 1, progress: 0, start: true, end: false });
  const [grabbing, setGrabbing] = useState(false);

  const list = useMemo(() => (tab === "all" ? items : items.filter((p) => p.group === tab)), [items, tab]);
  const visibleTabs = useMemo(
    () => (tabs ?? []).filter((t) => items.some((p) => p.group === t.key)),
    [tabs, items],
  );

  const step = () => {
    const card = track.current?.firstElementChild as HTMLElement | null;
    return card ? card.offsetWidth + GAP : 1;
  };

  const update = useCallback(() => {
    const el = track.current;
    if (!el) return;
    const max = Math.max(1, el.scrollWidth - el.clientWidth);
    setPos({
      current: Math.min(list.length, Math.round(el.scrollLeft / step()) + 1),
      progress: el.scrollLeft / max,
      start: el.scrollLeft <= 2,
      end: el.scrollLeft >= max - 2,
    });
  }, [list.length]);

  useEffect(() => {
    track.current?.scrollTo({ left: 0 });
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, [update, tab]);

  const pauseForAWhile = () => (resumeAt.current = Date.now() + RESUME_AFTER);

  const go = (dir: 1 | -1) => {
    const el = track.current;
    if (!el) return;
    pauseForAWhile();
    el.scrollBy({ left: dir * step(), behavior: "smooth" });
  };

  // autoplay: one card every `interval`, back to the start at the end
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = setInterval(() => {
      const el = track.current;
      if (!el || hovering.current || drag.current.active || document.hidden || Date.now() < resumeAt.current) return;
      if (el.scrollLeft >= el.scrollWidth - el.clientWidth - 4) el.scrollTo({ left: 0, behavior: "smooth" });
      else el.scrollBy({ left: step(), behavior: "smooth" });
    }, interval);
    return () => clearInterval(id);
  }, [interval]);

  // mouse drag (touch keeps native swipe scrolling)
  const onPointerDown = (e: React.PointerEvent) => {
    if (e.pointerType !== "mouse" || e.button !== 0 || !track.current) return;
    if ((e.target as HTMLElement).closest("button")) return; // let quick-add buttons click
    const el = track.current;
    drag.current = { active: true, moved: false, startX: e.clientX, startScroll: el.scrollLeft, lastX: e.clientX, lastT: performance.now(), v: 0 };
    el.style.scrollSnapType = "none";
    el.style.scrollBehavior = "auto";
    pauseForAWhile();
  };
  const onPointerMove = (e: React.PointerEvent) => {
    const d = drag.current;
    const el = track.current;
    if (!d.active || !el) return;
    const dx = e.clientX - d.startX;
    if (!d.moved && Math.abs(dx) > 5) {
      d.moved = true;
      setGrabbing(true);
      el.setPointerCapture(e.pointerId);
    }
    if (!d.moved) return;
    el.scrollLeft = d.startScroll - dx;
    const now = performance.now();
    d.v = (e.clientX - d.lastX) / Math.max(1, now - d.lastT);
    d.lastX = e.clientX;
    d.lastT = now;
  };
  const endDrag = () => {
    const d = drag.current;
    const el = track.current;
    if (!d.active || !el) return;
    d.active = false;
    setGrabbing(false);
    if (d.moved) el.scrollBy({ left: -d.v * 320, behavior: "smooth" });
    setTimeout(() => {
      el.style.scrollSnapType = "";
      el.style.scrollBehavior = "";
    }, 420);
    pauseForAWhile();
  };

  if (!items.length) return null;

  const maxOff = Math.max(0, ...items.map((p) => (p.compareAt ? Math.round((1 - p.price / p.compareAt) * 100) : 0)));
  const pad = (n: number) => String(n).padStart(2, "0");
  const muted = dark ? "text-white/60" : "text-ink/60";
  const ringBtn = dark
    ? "border-white/25 hover:enabled:border-white hover:enabled:bg-white hover:enabled:text-ink"
    : "border-ink/20 hover:enabled:border-ink hover:enabled:bg-ink hover:enabled:text-white";

  return (
    <section className={`overflow-hidden py-16 sm:py-24 ${dark ? "bg-ink text-white" : "bg-white text-ink"}`}>
      <div className="mx-auto grid max-w-site gap-10 px-[var(--pad)] lg:grid-cols-[300px_minmax(0,1fr)] lg:gap-12">
        {/* ---------- intro panel ---------- */}
        <div className="flex flex-col">
          <p className="flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.22em] text-brand">
            <span className="h-px w-8 bg-brand" />
            {eyebrow}
          </p>
          <h2 className="mt-4 font-heading text-5xl font-extrabold uppercase leading-[0.9] sm:text-6xl">{title}</h2>
          {dark && maxOff > 0 && (
            <p className="mt-4 font-heading text-2xl font-bold uppercase text-brand">Save up to {maxOff}%</p>
          )}
          <p className={`mt-4 max-w-sm text-[15px] leading-relaxed ${muted}`}>{intro}</p>

          {visibleTabs.length > 1 && (
            <div className="-mx-1 mt-7 flex gap-2 overflow-x-auto px-1 pb-1 [scrollbar-width:none] lg:flex-col lg:items-start lg:overflow-visible">
              {[{ key: "all", label: "All" }, ...visibleTabs].map((t) => {
                const on = tab === t.key;
                const n = t.key === "all" ? items.length : items.filter((p) => p.group === t.key).length;
                return (
                  <button
                    key={t.key}
                    type="button"
                    onClick={() => setTab(t.key)}
                    className={`shrink-0 whitespace-nowrap font-heading text-base font-bold uppercase tracking-[0.1em] transition lg:text-lg ${
                      on
                        ? `rounded-full px-4 py-1.5 lg:rounded-none lg:px-0 lg:py-0.5 ${dark ? "bg-white text-ink lg:bg-transparent lg:text-white" : "bg-ink text-white lg:bg-transparent lg:text-ink"}`
                        : `rounded-full px-4 py-1.5 lg:rounded-none lg:px-0 lg:py-0.5 ${dark ? "text-white/45 hover:text-white" : "text-ink/40 hover:text-ink"}`
                    }`}
                  >
                    <span className={on ? "lg:border-b-2 lg:border-brand" : ""}>{t.label}</span>
                    <sup className="ml-1 text-[10px] font-semibold opacity-60">{n}</sup>
                  </button>
                );
              })}
            </div>
          )}

          {/* counter + arrows + link */}
          <div className="mt-8 flex items-center gap-5 lg:mt-auto lg:pt-10">
            <p className="font-heading text-lg font-bold tabular-nums tracking-wider">
              {pad(pos.current)} <span className={muted}>/ {pad(list.length)}</span>
            </p>
            <div className="flex gap-2">
              {([-1, 1] as const).map((dir) => (
                <button
                  key={dir}
                  type="button"
                  aria-label={dir === -1 ? "Previous product" : "Next product"}
                  disabled={dir === -1 ? pos.start : pos.end}
                  onClick={() => go(dir)}
                  className={`grid size-12 place-items-center rounded-full border transition disabled:cursor-not-allowed disabled:opacity-30 ${ringBtn}`}
                >
                  <Svg d={dir === -1 ? "left" : "right"} />
                </button>
              ))}
            </div>
            {href && (
              <Link href={href} className="ml-auto font-heading text-sm font-bold uppercase tracking-[0.14em] underline decoration-brand decoration-2 underline-offset-[6px] hover:text-brand lg:hidden">
                View all
              </Link>
            )}
          </div>
          {href && (
            <Link href={href} className="mt-6 hidden items-center gap-2 font-heading text-sm font-bold uppercase tracking-[0.14em] hover:text-brand lg:inline-flex">
              View all <Svg d="arrow" size={16} />
            </Link>
          )}
        </div>

        {/* ---------- track: bleeds to the right edge of the viewport ---------- */}
        <div className="min-w-0 lg:mr-[calc((100vw-min(100vw,1440px))/-2-var(--pad))]">
          <div
            ref={track}
            onScroll={update}
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={endDrag}
            onPointerCancel={endDrag}
            onMouseEnter={() => (hovering.current = true)}
            onMouseLeave={() => {
              hovering.current = false;
              endDrag();
            }}
            onFocus={pauseForAWhile}
            onTouchStart={pauseForAWhile}
            onWheel={pauseForAWhile}
            onClickCapture={(e) => {
              if (drag.current.moved) {
                e.preventDefault();
                e.stopPropagation();
                drag.current.moved = false;
              }
            }}
            className={`flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-smooth pb-4 pr-[var(--pad)] pt-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden ${
              grabbing ? "cursor-grabbing" : "cursor-grab"
            }`}
          >
            {list.map((p) => (
              <div key={p.slug} className="w-[250px] shrink-0 snap-start sm:w-[290px] lg:w-[310px]">
                <Card p={p} />
              </div>
            ))}
          </div>

          {/* progress */}
          <div className={`mr-[var(--pad)] mt-6 h-[3px] overflow-hidden rounded-full ${dark ? "bg-white/15" : "bg-ink/10"}`}>
            <div
              className="h-full origin-left rounded-full bg-brand transition-transform duration-200"
              style={{ transform: `scaleX(${Math.max(0.06, pos.progress)})` }}
            />
          </div>
        </div>
      </div>
    </section>
  );
}
