"use client";

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";

export type CartItem = {
  slug: string;
  name: string;
  price: number;
  image: string;
  option?: string;
  qty: number;
};

type CartCtx = {
  items: CartItem[];
  count: number;
  total: number;
  open: boolean;
  setOpen: (v: boolean) => void;
  add: (item: Omit<CartItem, "qty">, qty?: number) => void;
  setQty: (slug: string, option: string | undefined, qty: number) => void;
  remove: (slug: string, option: string | undefined) => void;
  clear: () => void;
};

const Ctx = createContext<CartCtx | null>(null);
const KEY = "moto-cart-v1";
const same = (a: CartItem, slug: string, option?: string) => a.slug === slug && a.option === option;

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [open, setOpen] = useState(false);
  const [loaded, setLoaded] = useState(false);

  // Load after hydration so server and client HTML match.
  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) setItems(JSON.parse(raw));
    } catch {}
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (loaded) localStorage.setItem(KEY, JSON.stringify(items));
  }, [items, loaded]);

  const add: CartCtx["add"] = (item, qty = 1) => {
    setItems((prev) => {
      const hit = prev.find((p) => same(p, item.slug, item.option));
      if (hit) return prev.map((p) => (p === hit ? { ...p, qty: p.qty + qty } : p));
      return [...prev, { ...item, qty }];
    });
    setOpen(true);
  };

  const setQty: CartCtx["setQty"] = (slug, option, qty) =>
    setItems((prev) =>
      qty <= 0
        ? prev.filter((p) => !same(p, slug, option))
        : prev.map((p) => (same(p, slug, option) ? { ...p, qty } : p)),
    );

  const remove: CartCtx["remove"] = (slug, option) => setItems((prev) => prev.filter((p) => !same(p, slug, option)));

  const count = items.reduce((n, i) => n + i.qty, 0);
  const total = items.reduce((n, i) => n + i.qty * i.price, 0);

  return (
    <Ctx.Provider value={{ items, count, total, open, setOpen, add, setQty, remove, clear: () => setItems([]) }}>
      {children}
    </Ctx.Provider>
  );
}

export function useCart() {
  const c = useContext(Ctx);
  if (!c) throw new Error("useCart must be used inside <CartProvider>");
  return c;
}
