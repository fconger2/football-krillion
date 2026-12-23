import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { CONFIG } from "@/lib/config";
import { RegisterServiceWorker } from "@/components/RegisterServiceWorker";
import "./globals.css";

export const metadata: Metadata = {
  title: CONFIG.appName,
  description: "A daily football trivia game where obscure correct answers beat obvious ones.",
  ...(CONFIG.siteUrl ? { metadataBase: new URL(CONFIG.siteUrl) } : {}),
  icons: { icon: "/icon.svg", apple: "/apple-touch-icon.png" },
  appleWebApp: { capable: true, title: CONFIG.appName, statusBarStyle: "black-translucent" },
  formatDetection: { telephone: false },
};
export const viewport: Viewport = { width: "device-width", initialScale: 1, viewportFit: "cover", themeColor: "#0b120e" };

export default function RootLayout({ children }: { children: ReactNode }) {
  return <html lang="en"><body>{children}<RegisterServiceWorker /></body></html>;
}
