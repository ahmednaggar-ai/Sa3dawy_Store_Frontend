"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { useCart } from "./CartProvider";
import s from "./Header.module.css";

export type NavGroup = {
  key: string;
  label: string;
  blurb: string;
  image: string;
  categories: { label: string; slug: string }[];
};
export type NavBikeCategory = { slug: string; name: string; image: string; count: number };

type Props = { groups: NavGroup[]; bikeCategories: NavBikeCategory[]; phone: string };

const POPULAR = ["Full face helmet", "Alpinestars", "Brake pads", "Motul", "Frame sliders", "S1000RR"];
const OPEN_DELAY = 90; // ms: avoids flicker when the mouse just passes over the nav
const CLOSE_DELAY = 180; // ms: lets the mouse travel from the nav item down into the panel

export default function Header({ groups, bikeCategories, phone }: Props) {
  const { count, setOpen: setCartOpen } = useCart();
  const pathname = usePathname();
  const router = useRouter();

  const [mega, setMega] = useState<string | null>(null); // which desktop panel is open
  const [drawer, setDrawer] = useState(false); // mobile menu
  const [expanded, setExpanded] = useState<string | null>("motorcycles"); // mobile accordion
  const [search, setSearch] = useState(false);
  const [q, setQ] = useState("");
  const [scrolled, setScrolled] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  const closeAll = useCallback(() => {
    clearTimeout(timer.current);
    setMega(null);
    setDrawer(false);
    setSearch(false);
  }, []);

  // Close everything after navigation
  useEffect(() => closeAll(), [pathname, closeAll]);

  // Escape closes; scroll shadow
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && closeAll();
    const onScroll = () => setScrolled(window.scrollY > 8);
    window.addEventListener("keydown", onKey);
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("scroll", onScroll);
    };
  }, [closeAll]);

  // Lock page scroll while the mobile drawer is open
  useEffect(() => {
    document.body.style.overflow = drawer ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [drawer]);

  const openSoon = (key: string) => {
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setMega(key), mega ? 0 : OPEN_DELAY);
  };
  const closeSoon = () => {
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setMega(null), CLOSE_DELAY);
  };
  const keepOpen = () => clearTimeout(timer.current);

  const submitSearch = (term: string) => {
    if (!term.trim()) return;
    router.push(`/search?q=${encodeURIComponent(term.trim())}`);
    closeAll();
  };

  const items = [
    { key: "motorcycles", label: "Motorcycles", href: "/motorcycles" },
    ...groups.map((g) => ({ key: g.key, label: g.label, href: `/shop/${g.key}` })),
  ];
  const isActive = (href: string) => pathname === href || pathname.startsWith(href + "/");
  const activeGroup = groups.find((g) => g.key === mega);

  return (
    <>
      <header className={`${s.header} ${scrolled ? s.scrolled : ""}`} onMouseLeave={closeSoon}>
        <div className={s.bar}>
          <button className={s.burger} aria-label="Open menu" aria-expanded={drawer} onClick={() => setDrawer(true)}>
            <span />
            <span />
            <span />
          </button>

          <Link href="/" className={s.logo} aria-label="Sa3dawy Store home" onClick={closeAll} onMouseEnter={closeSoon}>
            <Image src="/logo.png" alt="Sa3dawy Store" width={194} height={44} priority unoptimized />
          </Link>

          <nav className={s.nav} aria-label="Main">
            {items.map((it) => (
              <Link
                key={it.key}
                href={it.href}
                className={`${s.navLink} ${isActive(it.href) ? s.active : ""} ${mega === it.key ? s.hover : ""}`}
                aria-expanded={mega === it.key}
                onMouseEnter={() => openSoon(it.key)}
                onFocus={() => setMega(it.key)}
                onClick={closeAll}
              >
                {it.label}
                <svg className={s.chev} width="10" height="10" viewBox="0 0 10 10" aria-hidden>
                  <path d="M1 3l4 4 4-4" fill="none" stroke="currentColor" strokeWidth="1.6" />
                </svg>
              </Link>
            ))}
          </nav>

          <div className={s.actions} onMouseEnter={closeSoon}>
            <a href={`tel:${phone}`} className={s.phone} aria-label={`Call ${phone}`}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2" />
              </svg>
              <span>{phone}</span>
            </a>
            <button
              className={`${s.iconBtn} ${search ? s.on : ""}`}
              aria-label="Search"
              aria-expanded={search}
              onClick={() => {
                setMega(null);
                setSearch(!search);
              }}
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="11" cy="11" r="7" />
                <path d="m20 20-3.5-3.5" />
              </svg>
            </button>
            <button
              className={s.iconBtn}
              aria-label={`Cart, ${count} items`}
              onClick={() => {
                closeAll();
                setCartOpen(true);
              }}
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M6 7h12l-1 13H7L6 7Z" />
                <path d="M9 7a3 3 0 0 1 6 0" />
              </svg>
              {count > 0 && <span className={s.count}>{count}</span>}
            </button>
          </div>
        </div>

        {/* ---------- Desktop mega panel ---------- */}
        <div className={`${s.panel} ${mega ? s.panelOpen : ""}`} onMouseEnter={keepOpen} aria-hidden={!mega}>
          {mega === "motorcycles" && (
            <div className={s.panelInner}>
              <div className={s.panelHead}>
                <p className={s.panelTitle}>Shop motorcycles by category</p>
                <Link href="/motorcycles" className={s.allLink} onClick={closeAll}>
                  All categories &rarr;
                </Link>
              </div>
              <div className={s.bikeGrid}>
                {bikeCategories.map((c) => (
                  <Link key={c.slug} href={`/motorcycles/${c.slug}`} className={s.bikeCard} onClick={closeAll}>
                    <span className={s.bikeImg}>
                      <Image src={c.image} alt="" fill sizes="200px" />
                    </span>
                    <span className={s.bikeName}>{c.name}</span>
                    <span className={s.bikeCount}>{c.count}</span>
                  </Link>
                ))}
              </div>
            </div>
          )}

          {activeGroup && (
            <div className={`${s.panelInner} ${s.shopPanel}`}>
              <div>
                <p className={s.panelTitle}>{activeGroup.label}</p>
                <div className={s.catCols}>
                  <Link href={`/shop/${activeGroup.key}`} className={s.catLink} onClick={closeAll}>
                    <strong>All {activeGroup.label}</strong>
                  </Link>
                  {activeGroup.categories.map((c) => (
                    <Link key={c.slug} href={`/shop/${activeGroup.key}?category=${c.slug}`} className={s.catLink} onClick={closeAll}>
                      {c.label}
                    </Link>
                  ))}
                  <Link href={`/shop/${activeGroup.key}?sort=new`} className={s.catLink} onClick={closeAll}>
                    New arrivals
                  </Link>
                </div>
              </div>
              <Link href={`/shop/${activeGroup.key}`} className={s.feature} onClick={closeAll}>
                <Image src={activeGroup.image} alt="" fill sizes="420px" />
                <span className={s.featureText}>
                  <span className={s.featureTitle}>{activeGroup.label}</span>
                  <span className={s.featureBlurb}>{activeGroup.blurb}</span>
                  <span className={s.featureCta}>Shop now &rarr;</span>
                </span>
              </Link>
            </div>
          )}
        </div>

        {/* ---------- Search panel ---------- */}
        {search && (
          <div className={s.search}>
            <form
              className={s.searchForm}
              onSubmit={(e) => {
                e.preventDefault();
                submitSearch(q);
              }}
            >
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
                <circle cx="11" cy="11" r="7" />
                <path d="m20 20-3.5-3.5" />
              </svg>
              <input autoFocus placeholder="Search motorcycles, helmets, parts or a product code" value={q} onChange={(e) => setQ(e.target.value)} />
              <button type="submit" className="btn btn-red">
                Search
              </button>
            </form>
            <div className={s.popular}>
              <span>Popular:</span>
              {POPULAR.map((t) => (
                <button key={t} type="button" onClick={() => submitSearch(t)}>
                  {t}
                </button>
              ))}
            </div>
          </div>
        )}
      </header>

      {/* Dim the page behind an open panel; clicking it closes the panel */}
      <div className={`${s.scrim} ${mega || search ? s.scrimOn : ""}`} onClick={closeAll} aria-hidden />

      {/* ---------- Mobile drawer ---------- */}
      <div className={`${s.drawerScrim} ${drawer ? s.scrimOn : ""}`} onClick={() => setDrawer(false)} aria-hidden />
      <aside className={`${s.drawer} ${drawer ? s.drawerOpen : ""}`} aria-label="Menu" aria-hidden={!drawer}>
        <div className={s.drawerHead}>
          <Image src="/logo.png" alt="Sa3dawy Store" width={150} height={34} unoptimized />
          <button className={s.iconBtn} aria-label="Close menu" onClick={() => setDrawer(false)}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M6 6l12 12M18 6 6 18" />
            </svg>
          </button>
        </div>

        <nav className={s.drawerNav}>
          <section>
            <button className={s.accBtn} aria-expanded={expanded === "motorcycles"} onClick={() => setExpanded(expanded === "motorcycles" ? null : "motorcycles")}>
              Motorcycles <span aria-hidden>{expanded === "motorcycles" ? "−" : "+"}</span>
            </button>
            {expanded === "motorcycles" && (
              <div className={s.accBody}>
                <Link href="/motorcycles" onClick={closeAll} className={s.accAll}>
                  All categories
                </Link>
                {bikeCategories.map((c) => (
                  <Link key={c.slug} href={`/motorcycles/${c.slug}`} onClick={closeAll} className={s.accBike}>
                    <span className={s.accThumb}>
                      <Image src={c.image} alt="" fill sizes="56px" />
                    </span>
                    {c.name}
                    <em>{c.count}</em>
                  </Link>
                ))}
              </div>
            )}
          </section>
          {groups.map((g) => (
            <section key={g.key}>
              <button className={s.accBtn} aria-expanded={expanded === g.key} onClick={() => setExpanded(expanded === g.key ? null : g.key)}>
                {g.label} <span aria-hidden>{expanded === g.key ? "−" : "+"}</span>
              </button>
              {expanded === g.key && (
                <div className={s.accBody}>
                  <Link href={`/shop/${g.key}`} onClick={closeAll} className={s.accAll}>
                    All {g.label}
                  </Link>
                  {g.categories.map((c) => (
                    <Link key={c.slug} href={`/shop/${g.key}?category=${c.slug}`} onClick={closeAll}>
                      {c.label}
                    </Link>
                  ))}
                </div>
              )}
            </section>
          ))}
        </nav>

        <div className={s.drawerFoot}>
          <Link href="/contact?topic=service" onClick={closeAll}>
            Service &amp; Maintenance
          </Link>
          <Link href="/contact" onClick={closeAll}>
            Contact Us
          </Link>
          <a href={`tel:${phone}`} className="btn btn-red block">
            Call {phone}
          </a>
        </div>
      </aside>
    </>
  );
}
