type LoaderArgs = { src: string; width: number; quality?: number };

// Resizes remote images on their own CDNs (Shopify + Unsplash). Local images ("/...") are served as-is.
export default function imageLoader({ src, width, quality }: LoaderArgs) {
  // Local files and Wuilt (sa3dawy.com showroom) images have no resize API: serve as-is.
  // (the #w fragment is never sent to the server; it only stops Next's "loader ignores width" warning)
  if (src.startsWith("/") || src.includes("wuilt")) return `${src}#w=${width}`;
  const sep = src.includes("?") ? "&" : "?";
  if (src.includes("cdn.shopify.com") || src.includes("/cdn/shop/")) return `${src}${sep}width=${width}`;
  return `${src}${sep}w=${width}&q=${quality ?? 75}&auto=format&fit=crop`;
}
