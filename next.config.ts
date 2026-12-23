import type { NextConfig } from "next";

/** Static export: hosts anywhere, works offline, and is what the iOS app bundles. */
const config: NextConfig = { output: "export", trailingSlash: true, reactStrictMode: true };
export default config;
