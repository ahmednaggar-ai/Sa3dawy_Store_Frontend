"use client";

import Image from "next/image";
import { useEffect, useState } from "react";

export type BgSlide = { src: string; position?: string }; // position: CSS object-position, e.g. "70% 40%"

// Full-bleed background slideshow for the hero: photos crossfade and the visible one slowly zooms/pans
// (Ken Burns). The thin bars at the bottom are the timer: when the active bar's animation ends, the
// next photo comes in. Stops while the tab is hidden; no autoplay for people who prefer reduced motion.
export default function HeroBackground({ slides, interval = 6000 }: { slides: BgSlide[]; interval?: number }) {
  const [index, setIndex] = useState(0);
  const [prev, setPrev] = useState<number | null>(null);
  const [hidden, setHidden] = useState(false);
  const [reduced, setReduced] = useState(false);
  // Load photos on demand: the first one with the page, each next one only once the slideshow gets close to it,
  // so the page doesn't download all background photos at once.
  const [reached, setReached] = useState(-1); // -1 until hydrated: server HTML only has the first photo
  const shouldRender = (i: number) => i === 0 || (reached >= 0 && i <= reached + 1);

  useEffect(() => {
    setReached((r) => Math.max(r, index));
  }, [index]);

  useEffect(() => {
    setReduced(window.matchMedia("(prefers-reduced-motion: reduce)").matches);
    const onVis = () => setHidden(document.hidden);
    document.addEventListener("visibilitychange", onVis);
    return () => document.removeEventListener("visibilitychange", onVis);
  }, []);

  const autoplay = !reduced && slides.length > 1;
  const next = () => {
    setPrev(index);
    setIndex((index + 1) % slides.length);
  };

  return (
    <>
      <div aria-hidden className="absolute inset-0 -z-20 overflow-hidden">
        {slides.map((s, i) => {
          const visible = i === index;
          if (!shouldRender(i)) return null;
          return (
            <Image
              key={s.src}
              src={s.src}
              alt=""
              fill
              priority={i === 0}
              sizes="100vw"
              style={{ objectPosition: s.position ?? "70% 40%" }}
              className={`object-cover transition-opacity duration-[1600ms] ease-in-out ${visible ? "opacity-100" : "opacity-0"} ${
                visible || i === prev ? "motion-safe:animate-kenburns" : ""
              } ${hidden ? "[animation-play-state:paused]" : ""}`}
            />
          );
        })}
      </div>

      {autoplay && (
        <div aria-hidden className="absolute bottom-5 left-1/2 z-10 flex w-40 -translate-x-1/2 gap-1.5 sm:w-56">
          {slides.map((s, i) => (
            <span key={s.src} className="relative h-[2px] flex-1 overflow-hidden bg-white/25">
              <span
                key={i === index ? `on-${index}` : `off-${i}`}
                className={`absolute inset-0 origin-left bg-white ${i === index ? "animate-progress" : i < index ? "scale-x-100" : "scale-x-0"} ${
                  hidden ? "[animation-play-state:paused]" : ""
                }`}
                style={i === index ? { animationDuration: `${interval}ms` } : undefined}
                onAnimationEnd={i === index ? next : undefined}
              />
            </span>
          ))}
        </div>
      )}
    </>
  );
}
