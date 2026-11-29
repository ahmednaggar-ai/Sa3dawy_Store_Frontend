import Image from "next/image";
import Link from "next/link";
import { BRAND_ROWS, type Brand } from "@/lib/brands";

function BrandItem({ b, hidden }: { b: Brand; hidden?: boolean }) {
  return (
    <Link
      href={`/search?q=${encodeURIComponent(b.search ?? b.name)}`}
      className="brand-logo"
      title={b.name}
      aria-hidden={hidden}
      tabIndex={hidden ? -1 : undefined}
    >
      {b.logo ? (
        <Image src={b.logo} alt={hidden ? "" : b.name} width={b.w ?? 140} height={b.h ?? 56} />
      ) : (
        <span className="brand-word">{b.name}</span>
      )}
    </Link>
  );
}

// Infinite logo slider: each row's list is rendered twice and the track slides by exactly half its width.
export default function BrandMarquee() {
  return (
    <section className="section brands">
      <div className="container">
        <div className="section-head">
          <div>
            <p className="eyebrow">Official brands</p>
            <h2>Brands We Carry</h2>
          </div>
        </div>
      </div>

      {BRAND_ROWS.map((row, i) => (
        <div className="marquee-row" key={row.title}>
          <div className="container">
            <p className="marquee-title">{row.title}</p>
          </div>
          <div className="marquee" style={{ ["--duration" as string]: `${Math.max(25, row.brands.length * 3.2)}s` }}>
            <div className={`marquee-track ${i % 2 ? "reverse" : ""}`}>
              {row.brands.map((b) => (
                <BrandItem key={b.slug} b={b} />
              ))}
              {row.brands.map((b) => (
                <BrandItem key={`${b.slug}-dup`} b={b} hidden />
              ))}
            </div>
          </div>
        </div>
      ))}
    </section>
  );
}
