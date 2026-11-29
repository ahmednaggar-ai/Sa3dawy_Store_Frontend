import Image from "next/image";
import Link from "next/link";
import BrandMarquee from "@/components/BrandMarquee";
import { BikeCategoryTile, ProductCard } from "@/components/Cards";
import { IMAGES, STORE, bikeCategories, getNewArrivals, getOnSale, groups } from "@/lib/data";


export default async function Home() {
  const [arrivals, sale] = await Promise.all([getNewArrivals(12), getOnSale(12)]);

  return (
    <>
      {/* Hero */}
      <section className="hero">
        <Image src={IMAGES.hero} alt="Sport motorcycle on an open road" fill priority sizes="100vw" />
        <div className="container hero-content">
          <p className="eyebrow">Sa3dawy Garage &middot; New Cairo</p>
          <h1>
            All you need.
            <br />
            One place.
          </h1>
          <p className="lead">
            Helmets, certified riding gear, performance and OEM parts, and a garage that fits it all. Cash on delivery all over Egypt.
          </p>
          <div className="hero-ctas">
            <Link href="/shop/helmets" className="btn btn-red">
              Shop Helmets
            </Link>
            <Link href="/shop/parts" className="btn btn-outline">
              Find Parts
            </Link>
          </div>
        </div>
      </section>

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

      {/* New arrivals (live store data) */}
      {arrivals.length > 0 && (
        <section className="section" style={{ paddingTop: 0 }}>
          <div className="container">
            <div className="section-head">
              <h2>New Arrivals</h2>
              <Link href="/shop/parts?sort=new" className="link-arrow">
                View all
              </Link>
            </div>
            <div className="rail">
              {arrivals.map((p) => (
                <ProductCard key={p.slug} p={p} />
              ))}
            </div>
          </div>
        </section>
      )}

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

      {sale.length > 0 && (
        <section className="section" style={{ paddingTop: 0 }}>
          <div className="container">
            <div className="section-head">
              <h2>On Sale</h2>
            </div>
            <div className="rail">
              {sale.map((p) => (
                <ProductCard key={p.slug} p={p} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Garage / showroom editorial */}
      <section className="editorial">
        <div className="editorial-img">
          <Image src={IMAGES.workshop} alt="Mechanic working in the garage" fill sizes="(max-width: 900px) 100vw, 55vw" />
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
