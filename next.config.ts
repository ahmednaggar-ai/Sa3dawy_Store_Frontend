import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    // All photos go through Next's built-in optimizer (/_next/image): each is resized to the size it is
    // shown at, converted to WebP and cached on the server. These are the hosts it may fetch from.
    remotePatterns: [
      { protocol: "https", hostname: "cdn.shopify.com" }, // store products
      { protocol: "https", hostname: "sa3dawystore.com" },
      { protocol: "https", hostname: "assets.wuiltweb.com" }, // sa3dawy.com showroom photos
      { protocol: "https", hostname: "images.unsplash.com" }, // lifestyle photos
    ],
    // WebP only: AVIF is a bit smaller but much slower to encode, which made first loads of big photos time out
    formats: ["image/webp"],
    minimumCacheTTL: 60 * 60 * 24 * 30, // keep optimized images for 30 days
  },
  async redirects() {
    return [
      { source: "/safety", destination: "/shop/gear", permanent: false },
      { source: "/parts", destination: "/shop/parts", permanent: false },
      // keep old Shopify product links working after the switch
      { source: "/products/:handle", destination: "/product/:handle", permanent: true },
    ];
  },
};

export default nextConfig;
