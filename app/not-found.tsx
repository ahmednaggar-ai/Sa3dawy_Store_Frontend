import Link from "next/link";

export default function NotFound() {
  return (
    <div className="container" style={{ padding: "120px var(--pad)", display: "grid", gap: 20, justifyItems: "start" }}>
      <p className="eyebrow">404</p>
      <h1>Wrong turn</h1>
      <p className="muted">The page you are looking for does not exist.</p>
      <Link href="/" className="btn btn-dark">
        Back to Home
      </Link>
    </div>
  );
}
