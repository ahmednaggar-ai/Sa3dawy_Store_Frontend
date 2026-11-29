"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";

const PRODUCT_SORTS: [string, string][] = [
  ["", "Featured"],
  ["new", "Newest"],
  ["price-asc", "Price: low to high"],
  ["price-desc", "Price: high to low"],
  ["name", "Name A-Z"],
];

export const BIKE_SORTS: [string, string][] = [
  ["", "Featured"],
  ["year-desc", "Year: newest first"],
  ["year-asc", "Year: oldest first"],
  ["name", "Name A-Z"],
];

export default function SortSelect({ options = PRODUCT_SORTS }: { options?: [string, string][] }) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();

  return (
    <label className="sort">
      Sort by
      <select
        value={params.get("sort") ?? ""}
        onChange={(e) => {
          const next = new URLSearchParams(params.toString());
          if (e.target.value) next.set("sort", e.target.value);
          else next.delete("sort");
          router.push(`${pathname}?${next.toString()}`, { scroll: false });
        }}
      >
        {options.map(([v, l]) => (
          <option key={v} value={v}>
            {l}
          </option>
        ))}
      </select>
    </label>
  );
}
