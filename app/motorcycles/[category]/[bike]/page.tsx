import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import BikeGallery from "@/components/BikeGallery";
import { BikeCard } from "@/components/Cards";
import { STORE, getBike, getBikeCategory, getBikes } from "@/lib/data";

type Props = { params: Promise<{ category: string; bike: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { category, bike } = await params;
  const b = await getBike(category, bike);
  return b ? { title: b.name, description: `${b.name} at the Sa3dawy showroom.`, openGraph: { images: [b.image] } } : {};
}

const whatsapp = (phone: string, text: string) =>
  `https://wa.me/2${phone}?text=${encodeURIComponent(text)}`;

// Step 3: the bike itself.
export default async function BikePage({ params }: Props) {
  const { category, bike } = await params;
  const [b, cat] = await Promise.all([getBike(category, bike), getBikeCategory(category)]);
  if (!b || !cat) notFound();

  const related = (await getBikes({ category })).filter((x) => x.slug !== b.slug).slice(0, 3);
  const phones = b.phones.length ? b.phones : STORE.phones;
  const details: [string, string | number | undefined][] = [
    ["Make", b.make],
    ["Model", b.model],
    ["Year", b.year],
    ["Mileage", b.km ? `${b.km} km` : undefined],
    ...Object.entries(b.specs),
  ];

  return (
    <>
      <div className="container pdp">
        <BikeGallery images={b.images} name={b.name} />

        <div className="pdp-info">
          <p className="crumbs">
            <Link href="/motorcycles">Motorcycles</Link> / <Link href={`/motorcycles/${cat.slug}`}>{cat.name}</Link>
          </p>
          <p className="eyebrow" style={{ margin: 0 }}>
            {cat.name}
          </p>
          <h1 className="pdp-title">{b.name}</h1>
          <p className="muted">Price on request. Call or message us for the best offer.</p>

          <dl className="specs">
            {details
              .filter(([, v]) => v !== undefined && v !== "")
              .map(([k, v]) => (
                <div key={k}>
                  <dt>{k}</dt>
                  <dd>{v}</dd>
                </div>
              ))}
          </dl>

          {b.notes.length > 0 && (
            <div className="description">
              <h3>Modifications &amp; extras</h3>
              <ul className="perks">
                {b.notes.map((n) => (
                  <li key={n}>{n}</li>
                ))}
              </ul>
            </div>
          )}

          <a href={whatsapp(phones[0], `Hi Sa3dawy, I'm interested in the ${b.name}`)} target="_blank" rel="noreferrer" className="btn btn-red block">
            WhatsApp Us
          </a>
          <Link href={`/contact?topic=test-ride&bike=${b.slug}`} className="btn btn-dark block">
            Book a Test Ride / Viewing
          </Link>

          <div className="phones">
            <p className="option-label">Call the showroom</p>
            {phones.map((p) => (
              <a key={p} href={`tel:${p}`}>
                {p}
              </a>
            ))}
          </div>
        </div>
      </div>

      {related.length > 0 && (
        <section className="section" style={{ paddingTop: 0 }}>
          <div className="container">
            <div className="section-head">
              <h2>More {cat.name}</h2>
              <Link href={`/motorcycles/${cat.slug}`} className="link-arrow">
                View all
              </Link>
            </div>
            <div className="grid grid-3 bikes">
              {related.map((r) => (
                <BikeCard key={r.slug} b={r} />
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  );
}
