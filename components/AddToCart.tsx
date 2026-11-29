"use client";

import { useState } from "react";
import { useCart } from "./CartProvider";
import type { ProductOption } from "@/lib/data";

type Props = { slug: string; name: string; price: number; image: string; options: ProductOption[]; available: boolean };

export default function AddToCart({ slug, name, price, image, options, available }: Props) {
  const { add } = useCart();
  const [picked, setPicked] = useState<Record<string, string>>({});
  const [error, setError] = useState(false);

  const submit = () => {
    if (options.some((o) => !picked[o.name])) return setError(true);
    const option = options.map((o) => picked[o.name]).join(" / ") || undefined;
    add({ slug, name, price, image, option });
  };

  return (
    <div className="buy-box">
      {options.map((o) => (
        <div className="option-group" key={o.name}>
          <p className="option-label">
            {o.name}: <strong>{picked[o.name] ?? ""}</strong>
            {error && !picked[o.name] && <span className="error"> - please select</span>}
          </p>
          <div className="chips">
            {o.values.map((v) => (
              <button
                key={v}
                className={`chip ${picked[o.name] === v ? "selected" : ""}`}
                onClick={() => {
                  setPicked({ ...picked, [o.name]: v });
                  setError(false);
                }}
              >
                {v}
              </button>
            ))}
          </div>
        </div>
      ))}
      {available ? (
        <button className="btn btn-red block" onClick={submit}>
          Add to Cart
        </button>
      ) : (
        <button className="btn btn-dark block" disabled>
          Sold Out
        </button>
      )}
    </div>
  );
}
