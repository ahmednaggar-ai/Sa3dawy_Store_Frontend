import Image from "next/image";
import Link from "next/link";
import { subscribe } from "@/app/actions";
import { STORE, groups } from "@/lib/data";

export function Newsletter() {
  return (
    <section className="newsletter">
      <div className="container newsletter-inner">
        <div>
          <p className="eyebrow">Join the garage</p>
          <h2>Get new arrivals and offers first</h2>
        </div>
        <form action={subscribe} className="newsletter-form">
          <div className="newsletter-row">
            <input type="email" name="email" required placeholder="Your email address" aria-label="Email address" />
            <button className="btn btn-red" type="submit">
              Subscribe
            </button>
          </div>
          <label className="consent">
            <input type="checkbox" required /> I agree to receive marketing emails and accept the privacy policy.
          </label>
        </form>
      </div>
    </section>
  );
}

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="container footer-grid">
        <div>
          <Image src="/logo.png" alt="Sa3dawy Store" width={230} height={52} unoptimized />
          <p className="muted">
            {STORE.tagline}.
            <br />
            {STORE.address}
            <br />
            {STORE.phones.join(" / ")}
          </p>
          <div className="socials">
            {STORE.socials.map((s) => (
              <a key={s.label} href={s.href} target="_blank" rel="noreferrer">
                {s.label}
              </a>
            ))}
          </div>
        </div>
        <div>
          <p className="footer-title">Shop</p>
          {groups.map((g) => (
            <Link key={g.key} href={`/shop/${g.key}`}>
              {g.label}
            </Link>
          ))}
        </div>
        <div>
          <p className="footer-title">Garage</p>
          <Link href="/motorcycles">Showroom</Link>
          <Link href="/contact?topic=test-ride">Book a Test Ride</Link>
          <Link href="/contact?topic=service">Service & Maintenance</Link>
          <Link href="/contact?topic=parts">Order a Part</Link>
        </div>
        <div>
          <p className="footer-title">Help</p>
          <Link href="/contact">Contact Us</Link>
          <Link href="/contact">Shipping & Delivery</Link>
          <Link href="/contact">Returns & Exchange</Link>
          <Link href="/cart">My Cart</Link>
        </div>
      </div>
      <div className="container footer-bottom">
        <span>
          &copy; {new Date().getFullYear()} {STORE.name}. All rights reserved.
        </span>
        <span>Cash on delivery all over Egypt</span>
      </div>
    </footer>
  );
}
