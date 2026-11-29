import type { MetadataRoute } from "next";

// Web app manifest: name, colours and icon used when the site is added to a phone's home screen.
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Sa3dawy Store",
    short_name: "Sa3dawy",
    description: "Motorcycles, helmets, riding gear and parts in New Cairo.",
    start_url: "/",
    display: "standalone",
    background_color: "#0b0b0b",
    theme_color: "#0b0b0b",
    icons: [
      { src: "/icon.png", sizes: "512x512", type: "image/png" },
      { src: "/apple-icon.png", sizes: "180x180", type: "image/png" },
    ],
  };
}
