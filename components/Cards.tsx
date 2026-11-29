import Image from "next/image";
import Link from "next/link";
import { bikeHref, type Bike, type BikeCategory, type Product } from "@/lib/data";
import { formatPrice } from "@/lib/format";

export function ProductCard({ p }: { p: Product }) {
  const badge = !p.available ? "Sold out" : p.compareAt ? "Sale" : undefined;
  return (
    <Link href={`/product/${p.slug}`} className={`card ${p.available ? "" : "soldout"}`}>
      <div className="card-img product">
        <Image src={p.image} alt={p.name} fill sizes="(max-width: 700px) 50vw, 25vw" />
        {badge && <span className={`badge ${badge === "Sale" ? "badge-red" : "badge-dark"}`}>{badge}</span>}
      </div>
      <div className="card-body">
        <p className="card-cat">{p.vendor ?? p.category}</p>
        <h3 className="card-title product-title">{p.name}</h3>
        <p className="card-price">
          {formatPrice(p.price)}
          {p.compareAt && <s>{formatPrice(p.compareAt)}</s>}
        </p>
      </div>
    </Link>
  );
}

export function BikeCard({ b, categoryName }: { b: Bike; categoryName?: string }) {
  return (
    <Link href={bikeHref(b)} className="card">
      <div className="card-img wide">
        <Image src={b.image} alt={b.name} fill sizes="(max-width: 700px) 100vw, 33vw" />
        {b.year && b.year >= new Date().getFullYear() && <span className="badge badge-red">New</span>}
      </div>
      <div className="card-body">
        <p className="card-cat">{[categoryName ?? b.make, b.year].filter(Boolean).join(" · ")}</p>
        <h3 className="card-title">{b.name}</h3>
        <p className="spec-mini">{b.km ? `${b.km} km` : "Contact for details"}</p>
      </div>
    </Link>
  );
}

export function BikeCategoryTile({ c }: { c: BikeCategory }) {
  return (
    <Link href={`/motorcycles/${c.slug}`} className="tile cat-tile">
      <Image src={c.image} alt={c.name} fill sizes="(max-width: 640px) 50vw, 25vw" />
      <span className="tile-label">
        <span>
          {c.name}
          <small>
            {c.count} {c.count === 1 ? "vehicle" : "vehicles"}
          </small>
        </span>
        <span aria-hidden>&rarr;</span>
      </span>
    </Link>
  );
}
