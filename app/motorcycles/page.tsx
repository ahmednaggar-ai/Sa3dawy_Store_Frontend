import type { Metadata } from "next";
import Image from "next/image";
import { BikeCategoryTile } from "@/components/Cards";
import { IMAGES, bikes, getBikeCategories } from "@/lib/data";

export const metadata: Metadata = {
  title: "Motorcycles",
  description: "Sa3dawy showroom: sports, cruising, naked, touring, scooters, buggies, jet skis and more. Choose a category.",
};

// Step 1: choose a category.
export default async function MotorcyclesPage() {
  const categories = await getBikeCategories();

  return (
    <>
      <section className="page-hero">
        <Image src={IMAGES.lounge} alt="Sa3dawy showroom" fill priority sizes="100vw" />
        <div className="container">
          <p className="eyebrow">Sa3dawy Showroom</p>
          <h1>Motorcycles</h1>
          <p>
            {bikes.length} vehicles across {categories.length} categories. Choose a category to see what&apos;s in the showroom.
          </p>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="section-head">
            <h2>Choose a Category</h2>
          </div>
          <div className="cat-grid">
            {categories.map((c) => (
              <BikeCategoryTile key={c.slug} c={c} />
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
