"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect } from "react";
import { placeOrder } from "@/app/actions";
import { useCart } from "@/components/CartProvider";
import { formatPrice } from "@/lib/format";

export default function CartView({ ordered }: { ordered: boolean }) {
  const { items, total, setQty, remove, clear } = useCart();

  useEffect(() => {
    if (ordered) clear();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ordered]);

  if (ordered) {
    return (
      <div style={{ padding: "32px 0 80px" }}>
        <p className="notice">Thank you! Your order was received. A confirmation email is on its way.</p>
        <Link href="/" className="btn btn-dark">
          Continue Shopping
        </Link>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div style={{ padding: "32px 0 80px", display: "grid", gap: 20, justifyItems: "start" }}>
        <p className="muted">Your cart is empty.</p>
        <Link href="/shop/helmets" className="btn btn-dark">
          Shop Helmets
        </Link>
      </div>
    );
  }

  const shipping = 100; // flat delivery fee (EGP)

  return (
    <div className="cart-page">
      <div>
        <ul className="cart-lines">
          {items.map((i) => (
            <li key={i.slug + (i.option ?? "")}>
              <div className="drawer-img" style={{ width: 100, height: 100 }}>
                <Image src={i.image} alt={i.name} fill sizes="100px" />
              </div>
              <div>
                <Link href={`/product/${i.slug}`} className="drawer-name">
                  {i.name}
                </Link>
                {i.option && <p className="muted small">{i.option}</p>}
                <div className="qty">
                  <button type="button" onClick={() => setQty(i.slug, i.option, i.qty - 1)} aria-label="Decrease">
                    &minus;
                  </button>
                  <span>{i.qty}</span>
                  <button type="button" onClick={() => setQty(i.slug, i.option, i.qty + 1)} aria-label="Increase">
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

        <h2 style={{ fontSize: 28, margin: "40px 0 20px" }}>Delivery details</h2>
        <form id="checkout" action={placeOrder} className="form">
          <input type="hidden" name="items" value={JSON.stringify(items)} />
          <input type="hidden" name="total" value={(total + shipping).toFixed(2)} />
          <div className="form-row">
            <label>
              Full name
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
          <label>
            Address
            <input name="address" required autoComplete="street-address" />
          </label>
          <div className="form-row">
            <label>
              City
              <input name="city" required autoComplete="address-level2" />
            </label>
            <label>
              Payment
              <select name="payment">
                <option value="cod">Cash on delivery</option>
                <option value="store">Pay in store</option>
              </select>
            </label>
          </div>
        </form>
      </div>

      <aside className="summary">
        <h3>Order summary</h3>
        <div className="row-between">
          <span>Subtotal</span>
          <span>{formatPrice(total)}</span>
        </div>
        <div className="row-between">
          <span>Shipping</span>
          <span>{shipping ? formatPrice(shipping) : "Free"}</span>
        </div>
        <div className="row-between" style={{ borderTop: "1px solid #d6d6d6", paddingTop: 14 }}>
          <strong>Total</strong>
          <strong>{formatPrice(total + shipping)}</strong>
        </div>
        <button form="checkout" type="submit" className="btn btn-red block">
          Place Order
        </button>
        <p className="muted small">Pay cash on delivery. Online card payments can be added later.</p>
      </aside>
    </div>
  );
}
