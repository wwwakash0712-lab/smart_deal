import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: "Smart Deal - Trichy Price Compare",
    short_name: "Smart Deal",
    description: "Compare everyday prices from approved local shops in Tiruchirappalli.",
    start_url: "/",
    scope: "/",
    display: "standalone",
    background_color: "#f7f8fa",
    theme_color: "#123b32",
    lang: "en-IN",
    categories: ["shopping", "lifestyle"],
    icons: [
      { src: "/smart-deal-icon.svg", sizes: "any", type: "image/svg+xml", purpose: "any maskable" },
    ],
  };
}
