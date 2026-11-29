import type { Metadata } from "next";
import CartView from "./CartView";

export const metadata: Metadata = { title: "Cart & Checkout" };

type Props = { searchParams: Promise<{ ordered?: string }> };

export default async function CartPage({ searchParams }: Props) {
  const { ordered } = await searchParams;
  return (
    <div className="container">
      <div className="page-head">
        <h1 style={{ fontSize: "clamp(40px, 5vw, 72px)" }}>{ordered ? "Order placed" : "Checkout"}</h1>
      </div>
      <CartView ordered={!!ordered} />
    </div>
  );
}
