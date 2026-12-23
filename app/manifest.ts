import type { MetadataRoute } from "next";
import { CONFIG } from "@/lib/config";

export const dynamic = "force-static";
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: CONFIG.appName, short_name: CONFIG.appName, start_url: "/", display: "standalone", background_color: "#0c3b25", theme_color: "#0b120e",
    description: "Daily football trivia where obscure answers score more.",
    icons: [{ src: "/icon-192.png", sizes: "192x192", type: "image/png" }, { src: "/icon-512.png", sizes: "512x512", type: "image/png" }, { src: "/icon-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" }],
  };
}
