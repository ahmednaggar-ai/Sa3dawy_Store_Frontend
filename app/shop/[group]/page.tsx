import type { Metadata } from "next";
import { notFound } from "next/navigation";
import ProductListing from "@/components/ProductListing";
import { getGroup } from "@/lib/data";

type Props = {
  params: Promise<{ group: string }>;
  searchParams: Promise<{ category?: string; sort?: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const g = await getGroup((await params).group);
  return g ? { title: g.label, description: g.blurb } : {};
}

// Server-rendered per request: category filter and sort come from the URL.
export default async function ShopPage({ params, searchParams }: Props) {
  const [{ group: key }, { category, sort }] = await Promise.all([params, searchParams]);
  const group = await getGroup(key);
  if (!group) notFound();
  return <ProductListing group={group} category={category} sort={sort} />;
}
