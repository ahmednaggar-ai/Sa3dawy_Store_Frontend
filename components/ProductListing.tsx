import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { ProductCard } from "./Cards";
import SortSelect from "./SortSelect";
import { getProducts, slugify, type Group } from "@/lib/data";

type Props = { group: Group; category?: string; sort?: string };

export default async function ProductListing({ group, category, sort }: Props) {
  const list = await getProducts({ group: group.key, category, sort });
  const base = `/shop/${group.key}`;
  const current = group.categories.find((c) => slugify(c) === category);

  return (
    <>
      <section className="page-hero">
        <Image src={group.image} alt={group.label} fill priority sizes="100vw" />
        <div className="container">
          <p className="eyebrow">Sa3dawy Store</p>
          <h1>{current ?? group.label}</h1>
          <p>{group.blurb}</p>
        </div>
      </section>

      <div className="container listing">
        <aside className="filters">
          <h3>Category</h3>
          <Link href={base} className={!category ? "on" : ""}>
            All {group.label}
          </Link>
          {group.categories.map((c) => (
            <Link key={c} href={`${base}?category=${slugify(c)}`} className={category === slugify(c) ? "on" : ""}>
              {c}
            </Link>
          ))}
        </aside>

        <div>
          <div className="toolbar">
            <span className="muted">{list.length} products</span>
            <Suspense>
              <SortSelect />
            </Suspense>
          </div>
          {list.length ? (
            <div className="grid grid-3">
              {list.map((p) => (
                <ProductCard key={p.slug} p={p} />
              ))}
            </div>
          ) : (
            <p className="empty">No products in this category yet.</p>
          )}
        </div>
      </div>
    </>
  );
}
