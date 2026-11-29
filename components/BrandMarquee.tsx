import Link from "next/link";
import type { CSSProperties } from "react";
import { BRAND_ROWS, type Brand } from "@/lib/brands";

// Every logo is drawn at the same visual size: wide wordmarks get a lower height, square badges a taller one,
// so that all of them cover roughly the same area.
const TARGET_AREA = 4600; // px², at desktop size
function logoSize(b: Brand) {
  const ratio = (b.w ?? 3) / (b.h ?? 1);
  const h = Math.round(Math.min(54, Math.max(24, Math.sqrt(TARGET_AREA / ratio))));
  return { h, w: Math.round(h * ratio) };
}

function BrandItem({ b, hidden }: { b: Brand; hidden?: boolean }) {
  const common = "flex shrink-0 items-center px-7 sm:px-10";
  return (
    <Link
      href={`/search?q=${encodeURIComponent(b.search ?? b.name)}`}
      title={b.name}
      aria-hidden={hidden}
      tabIndex={hidden ? -1 : undefined}
      className={`${common} text-ink/45 transition-colors duration-300 hover:text-ink ${hidden ? "motion-reduce:hidden" : ""}`}
    >
      {b.logo ? (
        // the single-colour logo is used as a mask, so it takes the text colour (same look for every brand)
        <span
          role="img"
          aria-label={hidden ? undefined : b.name}
          className="block h-[calc(var(--h)*0.78)] w-[calc(var(--w)*0.78)] bg-current sm:h-(--h) sm:w-(--w)"
          style={
            {
              "--h": `${logoSize(b).h}px`,
              "--w": `${logoSize(b).w}px`,
              mask: `url(${b.logo}) center / contain no-repeat`,
              WebkitMask: `url(${b.logo}) center / contain no-repeat`,
            } as CSSProperties
          }
        />
      ) : (
        <span className="whitespace-nowrap font-heading text-[22px] font-extrabold uppercase leading-none tracking-[0.04em] sm:text-[28px]">
          {b.name}
        </span>
      )}
    </Link>
  );
}

// "Brands we carry": three rows of logos sliding in alternating directions. No boxes around the logos:
// every brand is shown in the same single colour and turns solid on hover.
export default function BrandMarquee() {
  const total = new Set(BRAND_ROWS.flatMap((r) => r.brands.map((b) => b.slug))).size;

  return (
    <section className="overflow-hidden border-t border-ink/10 bg-white py-20 text-ink sm:py-24">
      <div className="mx-auto max-w-site px-[var(--pad)]">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <p className="flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.22em] text-brand">
              <span className="h-px w-8 bg-brand" />
              Official stockist
            </p>
            <h2 className="mt-4 font-heading text-5xl font-extrabold uppercase leading-[0.9] sm:text-6xl">Brands we carry</h2>
          </div>
          <p className="max-w-sm text-[15px] leading-relaxed text-ink/60">
            Original helmets, riding gear, parts and motorcycles from <strong className="text-ink">{total} brands</strong>. Tap a
            logo to see everything we stock from it.
          </p>
        </div>
      </div>

      <div className="mt-12 sm:mt-16">
        {BRAND_ROWS.map((row, i) => (
          <div key={row.title} className="border-t border-ink/[0.07] last:border-b">
            <div className="mx-auto grid max-w-site items-center gap-y-3 px-[var(--pad)] py-6 lg:grid-cols-[200px_minmax(0,1fr)] lg:py-8">
              <p className="flex items-baseline gap-2 font-heading text-sm font-bold uppercase tracking-[0.16em]">
                {row.title}
                <span className="text-xs font-semibold text-ink/40">{row.brands.length}</span>
              </p>

              <div className="group/row overflow-hidden [mask-image:linear-gradient(90deg,transparent,#000_8%,#000_92%,transparent)]">
                <div
                  className={`flex w-max animate-marquee items-center group-hover/row:[animation-play-state:paused] motion-reduce:w-auto motion-reduce:animate-none motion-reduce:flex-wrap motion-reduce:gap-y-6 ${
                    i % 2 ? "[animation-direction:reverse]" : ""
                  }`}
                  style={{ animationDuration: `${Math.max(30, row.brands.length * 3.6)}s` }}
                >
                  {row.brands.map((b) => (
                    <BrandItem key={b.slug} b={b} />
                  ))}
                  {row.brands.map((b) => (
                    <BrandItem key={`${b.slug}-copy`} b={b} hidden />
                  ))}
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
