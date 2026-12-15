import type { NextConfig } from "next";
import { legacyRedirects } from "./src/content/legacy";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  async redirects() {
    return legacyRedirects();
  },
};

export default nextConfig;
