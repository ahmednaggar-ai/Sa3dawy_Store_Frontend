import Image from "next/image";
import Link from "next/link";
import BrandMarquee from "@/components/BrandMarquee";
import { BikeCategoryTile } from "@/components/Cards";
import Hero from "@/components/Hero";
import ProductCarousel, { type CarouselItem } from "@/components/ProductCarousel";
import { IMAGES, STORE, bikeCategories, getOnSale, getProducts, groups, type Product } from "@/lib/data";

// Only what the slider card needs is sent to the browser
const toItem = (p: Product, badge?: string): CarouselItem => ({
  slug: p.slug,
  name: p.name,
  brand: p.vendor ?? p.category,
  group: p.group,
  price: p.price,
  compareAt: p.compareAt,
  image: p.image,
  image2: p.images[1],
  badge,
  hasOptions: p.options.length > 0,
});

export default async function Home() {
  // New arrivals: the 6 newest in-stock products of every section, so each tab has something to show
  const perGroup = await Promise.all(
    groups.map(async (g) => (await getProducts({ group: g.key, sort: "new" })).filter((p) => p.available).slice(0, 6)),
  );
  const arrivals = perGroup.flat().sort((a, b) => (b.createdAt ?? "").localeCompare(a.createdAt ?? ""));
  const sale = await getOnSale(16);
  const tabs = groups.map((g) => ({ key: g.key, label: g.label }));

  return (
    <>
      <Hero />

      {/* Categories */}
      <section className="section">
        <div className="container">
          <div className="section-head">
            <h2>Top Categories</h2>
          </div>
          <div className="tiles">
            {groups.map((g) => (
              <Link key={g.key} href={`/shop/${g.key}`} className="tile">
                <Image src={g.image} alt={g.label} fill sizes="(max-width: 640px) 50vw, 20vw" />
                <span className="tile-label">
                  {g.label} <span aria-hidden>&rarr;</span>
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* New arrivals (live store data): draggable, auto-moving slider */}
      <ProductCarousel
        eyebrow="Just landed"
        title="New Arrivals"
        intro="The latest helmets, riding gear and parts to reach our shelves. Drag to browse, or pick a section."
        items={arrivals.map((p) => toItem(p, "New"))}
        tabs={tabs}
      />


      {/* Split promo banners */}
      <section className="split">
        <Link href="/shop/gear" className="banner">
          <Image src={IMAGES.riderGear} alt="Rider in full protective gear" fill sizes="(max-width: 900px) 100vw, 50vw" />
          <div className="banner-content">
            <p className="eyebrow">Ride protected</p>
            <h2>Safety Gear</h2>
            <p>Jackets, gloves, boots and pants with certified armour.</p>
            <span className="btn btn-white">Shop</span>
          </div>
        </Link>
        <Link href="/shop/parts" className="banner">
          <Image src={IMAGES.brakes} alt="Motorcycle brake caliper close-up" fill sizes="(max-width: 900px) 100vw, 50vw" />
          <div className="banner-content">
            <p className="eyebrow">Performance &amp; OEM</p>
            <h2>Parts &amp; Upgrades</h2>
            <p>Exhausts, brakes, sliders, oils and genuine parts, fitted at our garage.</p>
            <span className="btn btn-white">Shop</span>
          </div>
        </Link>
      </section>

      {/* Brand logo slider: safety brands, parts brands, motorcycle makes */}
      <BrandMarquee />

      <ProductCarousel
        eyebrow="Limited offers"
        title="On Sale"
        intro="Original gear and parts at reduced prices, while stock lasts. Cash on delivery all over Egypt."
        items={sale.map((p) => toItem(p))}
        variant="dark"
        interval={4200}
      />

      {/* Garage / showroom editorial */}
      <section className="editorial">
        <div className="editorial-img">
          <Image src={IMAGES.garage} alt="Suzuki Hayabusa on the Sa3dawy showroom floor" fill sizes="(max-width: 900px) 100vw, 55vw" />
        </div>
        <div className="editorial-copy">
          <p className="eyebrow">Sa3dawy Garage</p>
          <h2>Buy it here. Fit it here.</h2>
          <p>
            Bring your bike to our garage in New Cairo for fitting, servicing and maintenance. Our team installs every part we sell.
          </p>
          <p className="muted">{STORE.address}</p>
          <div className="hero-ctas">
            <Link href="/contact?topic=service" className="btn btn-red">
              Book a Service
            </Link>
            <a href={`tel:${STORE.phones[0]}`} className="btn btn-outline">
              Call {STORE.phones[0]}
            </a>
          </div>
        </div>
      </section>

      {/* Showroom */}
      <section className="section">
        <div className="container">
          <div className="section-head">
            <h2>The Showroom</h2>
            <Link href="/motorcycles" className="link-arrow">
              All categories
            </Link>
          </div>
          <div className="cat-grid">
            {bikeCategories.slice(0, 8).map((c) => (
              <BikeCategoryTile key={c.slug} c={c} />
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
