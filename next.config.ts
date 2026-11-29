import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    // Shopify and Unsplash resize on their own CDNs, so we use a custom loader instead of Next's optimizer.
    loader: "custom",
    loaderFile: "./lib/image-loader.ts",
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
