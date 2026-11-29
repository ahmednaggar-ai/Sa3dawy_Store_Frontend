import type { Metadata, Viewport } from "next";
import { Barlow_Condensed, Inter } from "next/font/google";
import "./globals.css";
import { CartProvider } from "@/components/CartProvider";
import Header from "@/components/Header";
import CartDrawer from "@/components/CartDrawer";
import Footer, { Newsletter } from "@/components/Footer";
import Preloader from "@/components/Preloader";
import { STORE, bikeCategories, groups, slugify } from "@/lib/data";

const display = Barlow_Condensed({ subsets: ["latin"], weight: ["500", "600", "700", "800"], variable: "--font-display" });
const body = Inter({ subsets: ["latin"], variable: "--font-body" });

export const metadata: Metadata = {
  title: { default: "Sa3dawy Store | Helmets, Riding Gear & Motorcycle Parts", template: "%s | Sa3dawy Store" },
  description: "All you need in motorcycles world in one place: helmets, safety gear, parts, accessories and a motorcycle showroom in New Cairo.",
  // Icons come from app/favicon.ico, app/icon.png and app/apple-icon.png (Next.js file conventions)
  applicationName: "Sa3dawy Store",
};

// Colours the mobile browser bar to match the black header
export const viewport: Viewport = { themeColor: "#0b0b0b" };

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
        {/* Loading screen on first load: a pure-CSS 3s animation, so it also ends without JavaScript */}
        <Preloader />
        <CartProvider>
          <a href="#main" className="skip">
            Skip to content
          </a>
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
