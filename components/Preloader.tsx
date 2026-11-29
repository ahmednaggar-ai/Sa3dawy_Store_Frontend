"use client";

import Image from "next/image";
import { useEffect, useState } from "react";

const SHOW_MS = 2400; // progress fills over this time (from the start of page load)
const FADE_MS = 600; // then fades out: 2400 + 600 = gone at ~3s

// Full-screen loading screen on the first page load. It is in the server HTML so it shows instantly,
// waits until the page has finished loading (and at least SHOW_MS), then fades out and unmounts.
// Client-side navigation doesn't remount the layout, so it only appears on a full load.
export default function Preloader() {
  const [percent, setPercent] = useState(0);
  const [leaving, setLeaving] = useState(false);
  const [gone, setGone] = useState(false);

  useEffect(() => {
    const root = document.documentElement;
    root.style.overflow = "hidden";

    let loaded = document.readyState === "complete";
    const onLoad = () => (loaded = true);
    window.addEventListener("load", onLoad);

    let raf = 0;
    const tick = () => {
      const t = performance.now(); // ms since navigation start
      const p = Math.min(1, t / SHOW_MS);
      // ease-out, and hold at 99% until the page has actually loaded
      const eased = 1 - Math.pow(1 - p, 3);
      setPercent(Math.round(eased * (loaded ? 100 : 99)));
      if (p >= 1 && loaded) {
        setPercent(100);
        setLeaving(true);
        return;
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("load", onLoad);
      root.style.overflow = "";
    };
  }, []);

  useEffect(() => {
    if (!leaving) return;
    document.documentElement.style.overflow = "";
    const id = setTimeout(() => setGone(true), FADE_MS);
    return () => clearTimeout(id);
  }, [leaving]);

  if (gone) return null;

  return (
    <div
      id="preloader"
      role="status"
      aria-live="polite"
      aria-label="Loading Sa3dawy Store"
      className={`fixed inset-0 z-[200] flex flex-col items-center justify-center bg-ink text-white transition-opacity ease-out ${
        leaving ? "pointer-events-none opacity-0" : "opacity-100"
      }`}
      style={{ transitionDuration: `${FADE_MS}ms` }}
    >
      <div className="motion-safe:animate-fade-in flex flex-col items-center">
        <Image src="/logo.png" alt="Sa3dawy Store" width={260} height={59} priority className="h-auto w-[200px] sm:w-[260px]" />

        <div className="mt-10 h-[3px] w-[220px] overflow-hidden rounded-full bg-white/15 sm:w-[280px]">
          <div className="h-full origin-left rounded-full bg-brand" style={{ transform: `scaleX(${percent / 100})` }} />
        </div>

        <div className="mt-4 flex w-[220px] justify-between text-[11px] font-semibold uppercase tracking-[0.2em] text-white/50 sm:w-[280px]">
          <span>Sa3dawy Garage</span>
          <span className="tabular-nums text-white">{percent}%</span>
        </div>
      </div>
    </div>
  );
}
