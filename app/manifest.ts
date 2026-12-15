import type { MetadataRoute } from "next";
export const dynamic = "force-static";
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Pavan Kalyan R", short_name: "Pavan Kalyan", description: "Projects, résumé and a 3D garage of tiny cars.",
    start_url: "/", display: "standalone", background_color: "#110d36", theme_color: "#110d36",
    icons: [{ src: "/icon-192.png", sizes: "192x192", type: "image/png" }, { src: "/icon-512.png", sizes: "512x512", type: "image/png" }, { src: "/icon-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" }],
  };
}
