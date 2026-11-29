"use client";

import Image from "next/image";
import { useEffect, useState } from "react";

const TOTAL_MS = 3000; // must match the CSS timeline (--animate-preloader-out ends at 2.4s + 0.6s)

// Loading screen on the first page load: the logo's own colours sweep across a dim SA3DAWY logo twice, then the logo
// fills with its real colours and the screen fades out, gone at 3s.
//
// The whole timeline is CSS (see --animate-logo-sweep / --animate-logo-fill / --animate-preloader-out in
// globals.css), so it starts the moment the HTML arrives and always ends at 3s, even if JavaScript is slow
// or blocked. JavaScript only removes the element from the page afterwards.
export default function Preloader() {
  const [gone, setGone] = useState(false);

  useEffect(() => {
    // the CSS animation has been running since navigation start; remove the element when it's done
    const id = setTimeout(() => setGone(true), Math.max(0, TOTAL_MS + 100 - performance.now()));
    return () => clearTimeout(id);
  }, []);

  if (gone) return null;

  return (
    <div
      id="preloader"
      role="status"
      aria-label="Loading Sa3dawy Store"
      onAnimationEnd={(e) => e.target === e.currentTarget && setGone(true)}
      className="fixed inset-0 z-[200] grid animate-preloader-out place-items-center bg-ink"
    >
      <div className="relative w-[260px] sm:w-[380px]">
        {/* dim base logo */}
        <Image src="/logo.png" alt="" width={623} height={141} priority unoptimized className="h-auto w-full opacity-[0.1]" />

        {/* the logo in its original colours sweeping across, twice */}
        <Image
          src="/logo.png"
          alt=""
          width={623}
          height={141}
          priority
          unoptimized
          aria-hidden
          className="absolute inset-0 h-auto w-full animate-logo-sweep motion-reduce:hidden"
        />

        {/* the real logo colours fill in and stay */}
        <Image
          src="/logo.png"
          alt="Sa3dawy Store"
          width={623}
          height={141}
          priority
          unoptimized
          className="absolute inset-0 h-auto w-full animate-logo-fill motion-reduce:animate-none"
        />
      </div>
    </div>
  );
}
