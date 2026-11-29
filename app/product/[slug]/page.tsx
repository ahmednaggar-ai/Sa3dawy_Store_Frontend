import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import AddToCart from "@/components/AddToCart";
import { ProductCard } from "@/components/Cards";
import { getGroup, getProduct, getProducts, slugify } from "@/lib/data";
import { formatPrice } from "@/lib/format";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = await getProduct((await params).slug);
  return p ? { title: p.name, description: p.description.slice(0, 160) || p.name, openGraph: { images: [p.image] } } : {};
}

export default async function ProductPage({ params }: Props) {
  const p = await getProduct((await params).slug);
  if (!p) notFound();

  const group = await getGroup(p.group);
  const base = `/shop/${p.group}`;
  const related = (await getProducts({ group: p.group, category: slugify(p.category) })).filter((x) => x.slug !== p.slug).slice(0, 4);

  return (
    <>
      <div className="container pdp">
        <div className="pdp-gallery">
          <div className="main square product">
            <Image src={p.images[0]} alt={p.name} fill priority sizes="(max-width: 900px) 100vw, 60vw" />
          </div>
          {p.images.length > 1 && (
            <div className="thumbs">
              {p.images.slice(1, 4).map((src, i) => (
                <div key={src} className="product">
                  <Image src={src} alt={`${p.name} image ${i + 2}`} fill sizes="20vw" />
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="pdp-info">
          <p className="crumbs">
            <Link href={base}>{group?.label}</Link> / <Link href={`${base}?category=${slugify(p.category)}`}>{p.category}</Link>
          </p>
          {p.vendor && <p className="eyebrow" style={{ margin: 0 }}>{p.vendor}</p>}
          <h1 className="pdp-title">{p.name}</h1>
          <p className="pdp-price">
            {p.compareAt ? <span className="sale">{formatPrice(p.price)}</span> : formatPrice(p.price)}
            {p.compareAt && <s>{formatPrice(p.compareAt)}</s>}
          </p>
          {p.code && <p className="muted small">Product code: {p.code}</p>}

          <AddToCart slug={p.slug} name={p.name} price={p.price} image={p.image} options={p.options} available={p.available} />

          <ul className="perks">
            <li>Cash on delivery all over Egypt</li>
            <li>Original products with warranty</li>
            {p.group === "parts" ? <li>Fitting available at Sa3dawy Garage</li> : <li>Try it on at our New Cairo store</li>}
          </ul>

          {p.description && (
            <div className="description">
              <h3>Details</h3>
              <p>{p.description}</p>
            </div>
          )}
        </div>
      </div>

      {related.length > 0 && (
        <section className="section" style={{ paddingTop: 0 }}>
          <div className="container">
            <div className="section-head">
              <h2>You may also like</h2>
            </div>
            <div className="grid grid-4">
              {related.map((r) => (
                <ProductCard key={r.slug} p={r} />
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  );
}
