import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "VALLEY RUSH — Shop More · Live Better.",
    short_name: "Valley Rush",
    description:
      "Local neighbourhood marketplace within 20 km of Bandipora Main Market (PIN 193502) — groceries, pharmacy medicines, fashion, electronics, and home appliances.",
    start_url: "/",
    display: "standalone",
    background_color: "#FFFFFF",
    theme_color: "#1D1D1F",
    icons: [
      {
        src: "/icon.png",
        sizes: "512x512",
        type: "image/png",
      },
    ],
  };
}
