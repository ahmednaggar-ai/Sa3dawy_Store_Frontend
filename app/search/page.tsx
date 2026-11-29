import type { Metadata } from "next";
import { BikeCard, ProductCard } from "@/components/Cards";
import { getBikes, getProducts } from "@/lib/data";

export const metadata: Metadata = { title: "Search" };

type Props = { searchParams: Promise<{ q?: string }> };

export default async function SearchPage({ searchParams }: Props) {
  const q = ((await searchParams).q ?? "").trim();
  const productHits = q ? await getProducts({ q }) : [];
  const bikeHits = q ? await getBikes({ q }) : [];
  const total = bikeHits.length + productHits.length;

  return (
    <div className="container" style={{ paddingBottom: 80 }}>
      <div className="page-head">
        <p className="eyebrow">Search</p>
        <h1 style={{ fontSize: "clamp(36px, 5vw, 64px)" }}>{q ? `"${q}"` : "Search"}</h1>
        <p className="muted" style={{ marginTop: 12 }}>
          {total} result{total === 1 ? "" : "s"}
        </p>
      </div>

      {productHits.length > 0 && (
        <section style={{ marginTop: 40 }}>
          <div className="grid grid-4">
            {productHits.map((p) => (
              <ProductCard key={p.slug} p={p} />
            ))}
          </div>
        </section>
      )}

      {bikeHits.length > 0 && (
        <section style={{ marginTop: 48 }}>
          <h2 style={{ fontSize: 28, marginBottom: 20 }}>Showroom</h2>
          <div className="grid grid-3 bikes">
            {bikeHits.map((b) => (
              <BikeCard key={b.slug} b={b} />
            ))}
          </div>
        </section>
      )}

      {q && total === 0 && <p className="empty">Nothing found. Try a bike model (e.g. &quot;S1000RR&quot;), a brand, or a product code.</p>}
    </div>
  );
}
