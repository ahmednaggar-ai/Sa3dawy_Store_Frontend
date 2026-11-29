import type { Metadata } from "next";
import { Barlow_Condensed, Inter } from "next/font/google";
import "./globals.css";
import { CartProvider } from "@/components/CartProvider";
import Header from "@/components/Header";
import CartDrawer from "@/components/CartDrawer";
import Footer, { Newsletter } from "@/components/Footer";
import { STORE, bikeCategories, groups, slugify } from "@/lib/data";

const display = Barlow_Condensed({ subsets: ["latin"], weight: ["500", "600", "700", "800"], variable: "--font-display" });
const body = Inter({ subsets: ["latin"], variable: "--font-body" });

export const metadata: Metadata = {
  title: { default: "Sa3dawy Store | Helmets, Riding Gear & Motorcycle Parts", template: "%s | Sa3dawy Store" },
  description: "All you need in motorcycles world in one place: helmets, safety gear, parts, accessories and a motorcycle showroom in New Cairo.",
  icons: { icon: "/logo.png" },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  // Menu data for the header (kept small: it is serialized to the client component)
  const nav = groups.map((g) => ({
    key: g.key,
    label: g.label,
    blurb: g.blurb,
    image: g.image,
    categories: g.categories.map((c) => ({ label: c, slug: slugify(c) })),
  }));
  const bikeNav = bikeCategories.map(({ slug, name, image, count }) => ({ slug, name, image, count }));

  return (
    <html lang="en" className={`${display.variable} ${body.variable}`}>
      <body>
        <CartProvider>
          <a href="#main" className="skip">
            Skip to content
          </a>
          <div className="announce">
            <span>Cash on delivery all over Egypt</span>
            <span className="hide-sm">Genuine parts &amp; certified gear</span>
            <span className="hide-sm">Garage fitting in New Cairo</span>
          </div>
          <Header groups={nav} bikeCategories={bikeNav} phone={STORE.phones[0]} />
          <CartDrawer />
          <main id="main">{children}</main>
          <Newsletter />
          <Footer />
        </CartProvider>
      </body>
    </html>
  );
}
