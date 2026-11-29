"use client";

import Image from "next/image";
import Link from "next/link";
import { useCart } from "./CartProvider";
import { formatPrice } from "@/lib/format";

export default function CartDrawer() {
  const { items, total, open, setOpen, setQty, remove } = useCart();

  return (
    <>
      <div className={`overlay ${open ? "show" : ""}`} onClick={() => setOpen(false)} />
      <aside className={`drawer ${open ? "open" : ""}`} aria-hidden={!open} aria-label="Shopping cart">
        <div className="drawer-head">
          <h2>Your Cart</h2>
          <button className="icon-btn" aria-label="Close cart" onClick={() => setOpen(false)}>
            &#x2715;
          </button>
        </div>

        {items.length === 0 ? (
          <div className="drawer-empty">
            <p>Your cart is empty.</p>
            <Link href="/shop/helmets" className="btn btn-dark" onClick={() => setOpen(false)}>
              Shop Helmets
            </Link>
          </div>
        ) : (
          <>
            <ul className="drawer-items">
              {items.map((i) => (
                <li key={i.slug + (i.option ?? "")}>
                  <div className="drawer-img">
                    <Image src={i.image} alt={i.name} fill sizes="80px" />
                  </div>
                  <div className="drawer-info">
                    <p className="drawer-name">{i.name}</p>
                    {i.option && <p className="muted small">{i.option}</p>}
                    <div className="qty">
                      <button onClick={() => setQty(i.slug, i.option, i.qty - 1)} aria-label="Decrease">
                        &minus;
                      </button>
                      <span>{i.qty}</span>
                      <button onClick={() => setQty(i.slug, i.option, i.qty + 1)} aria-label="Increase">
                        +
                      </button>
                    </div>
                  </div>
                  <div className="drawer-right">
                    <p>{formatPrice(i.price * i.qty)}</p>
                    <button className="link-btn" onClick={() => remove(i.slug, i.option)}>
                      Remove
                    </button>
                  </div>
                </li>
              ))}
            </ul>
            <div className="drawer-foot">
              <div className="row-between">
                <span>Subtotal</span>
                <strong>{formatPrice(total)}</strong>
              </div>
              <p className="muted small">Delivery fee added at checkout. Cash on delivery.</p>
              <Link href="/cart" className="btn btn-red block" onClick={() => setOpen(false)}>
                Checkout
              </Link>
            </div>
          </>
        )}
      </aside>
    </>
  );
}
