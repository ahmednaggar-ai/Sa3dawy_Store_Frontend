import type { Metadata } from "next";
import { sendEnquiry } from "@/app/actions";
import { STORE, bikes } from "@/lib/data";

export const metadata: Metadata = { title: "Contact & Test Rides" };

const topics = [
  ["test-ride", "Book a test ride"],
  ["finance", "Finance / quote"],
  ["trade-in", "Trade-in valuation"],
  ["service", "Service & maintenance"],
  ["parts", "Order a part"],
  ["general", "General question"],
];

type Props = { searchParams: Promise<{ topic?: string; bike?: string; sent?: string }> };

export default async function ContactPage({ searchParams }: Props) {
  const { topic = "general", bike = "", sent } = await searchParams;

  return (
    <div className="container contact-grid">
      <div>
        <p className="eyebrow">Get in touch</p>
        <h1 style={{ fontSize: "clamp(40px, 5vw, 72px)", marginBottom: 28 }}>Contact & Test Rides</h1>

        {sent && <p className="notice">Thanks! We received your request and will contact you within one business day.</p>}

        <form action={sendEnquiry} className="form">
          <div className="form-row">
            <label>
              Name
              <input name="name" required autoComplete="name" />
            </label>
            <label>
              Phone
              <input name="phone" type="tel" required autoComplete="tel" />
            </label>
          </div>
          <label>
            Email
            <input name="email" type="email" required autoComplete="email" />
          </label>
          <div className="form-row">
            <label>
              Topic
              <select name="topic" defaultValue={topic}>
                {topics.map(([v, l]) => (
                  <option key={v} value={v}>
                    {l}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Motorcycle
              <select name="bike" defaultValue={bike}>
                <option value="">Not sure yet</option>
                {bikes.map((b) => (
                  <option key={b.slug} value={b.slug}>
                    {b.name}
                  </option>
                ))}
              </select>
            </label>
          </div>
          <label>
            Preferred date
            <input name="date" type="date" />
          </label>
          <label>
            Message
            <textarea name="message" />
          </label>
          <button className="btn btn-red" type="submit">
            Send Request
          </button>
        </form>
      </div>

      <aside className="info-card">
        <div>
          <h3>Showroom</h3>
          <p className="muted">
            {STORE.address}
          </p>
        </div>
        <div>
          <h3>Opening hours</h3>
          <p className="muted">
            Mon-Sat 10:00-20:00
            <br />
            Sunday closed
          </p>
        </div>
        <div>
          <h3>Call us</h3>
          <p className="muted">
            {STORE.phones.map((p) => (
              <a key={p} href={`tel:${p}`} style={{ display: "block" }}>
                {p}
              </a>
            ))}
          </p>
        </div>
        <div>
          <h3>Workshop</h3>
          <p className="muted">Servicing, tyre fitting and parts installation, usually same week.</p>
        </div>
      </aside>
    </div>
  );
}
