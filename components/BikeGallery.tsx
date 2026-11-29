"use client";

import Image from "next/image";
import { useState } from "react";

// Main image + clickable thumbnail strip.
export default function BikeGallery({ images, name }: { images: string[]; name: string }) {
  const [active, setActive] = useState(0);

  return (
    <div className="pdp-gallery">
      <div className="main">
        <Image src={images[active]} alt={`${name} photo ${active + 1}`} fill priority sizes="(max-width: 900px) 100vw, 60vw" />
        {images.length > 1 && (
          <>
            <button className="gal-nav prev" aria-label="Previous photo" onClick={() => setActive((active - 1 + images.length) % images.length)}>
              &lsaquo;
            </button>
            <button className="gal-nav next" aria-label="Next photo" onClick={() => setActive((active + 1) % images.length)}>
              &rsaquo;
            </button>
            <span className="gal-count">
              {active + 1} / {images.length}
            </span>
          </>
        )}
      </div>
      {images.length > 1 && (
        <div className="gal-thumbs">
          {images.map((src, i) => (
            <button key={src} className={i === active ? "on" : ""} onClick={() => setActive(i)} aria-label={`Show photo ${i + 1}`}>
              <Image src={src} alt="" fill sizes="120px" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
