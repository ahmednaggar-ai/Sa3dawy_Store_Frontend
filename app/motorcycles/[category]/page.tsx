import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { BikeCard } from "@/components/Cards";
import SortSelect, { BIKE_SORTS } from "@/components/SortSelect";
import { getBikeCategories, getBikeCategory, getBikes } from "@/lib/data";

type Props = {
  params: Promise<{ category: string }>;
  searchParams: Promise<{ sort?: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const c = await getBikeCategory((await params).category);
  return c ? { title: `${c.name} | Motorcycles`, description: `${c.count} ${c.name.toLowerCase()} in the Sa3dawy showroom.` } : {};
}

// Step 2: the bikes in the chosen category (server-rendered per request).
export default async function BikeCategoryPage({ params, searchParams }: Props) {
  const [{ category }, { sort }] = await Promise.all([params, searchParams]);
  const cat = await getBikeCategory(category);
  if (!cat) notFound();
  const [list, categories] = await Promise.all([getBikes({ category, sort }), getBikeCategories()]);

  return (
    <>
      <section className="page-hero short">
        <Image src={cat.image} alt={cat.name} fill priority sizes="100vw" />
        <div className="container">
          <p className="crumbs light">
            <Link href="/motorcycles">Motorcycles</Link> / {cat.name}
          </p>
          <h1>{cat.name}</h1>
          <p>
            {cat.count} {cat.count === 1 ? "vehicle" : "vehicles"} in the showroom
          </p>
        </div>
      </section>

      <div className="container">
        <nav className="cat-chips" aria-label="Motorcycle categories">
          {categories.map((c) => (
            <Link key={c.slug} href={`/motorcycles/${c.slug}`} className={c.slug === cat.slug ? "on" : ""}>
              {c.name} <span>{c.count}</span>
            </Link>
          ))}
        </nav>

        <div className="toolbar">
          <span className="muted">{list.length} vehicles</span>
          <Suspense>
            <SortSelect options={BIKE_SORTS} />
          </Suspense>
        </div>

        <div className="grid grid-3 bikes" style={{ paddingBottom: 80 }}>
          {list.map((b) => (
            <BikeCard key={b.slug} b={b} />
          ))}
        </div>
      </div>
    </>
  );
}
