import type { NextConfig } from "next";
import { loadEnvConfig } from "@next/env";
import path from "path";

// Load `.env` from monorepo root (not only apps/web).
loadEnvConfig(path.resolve(__dirname, "../.."));

const nextConfig: NextConfig = {
  env: {
    // Client caches skip the demo catalog when real data comes from Postgres
    NEXT_PUBLIC_CATALOG_FROM_DB: process.env.DATABASE_URL ? "1" : "",
  },
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "*.public.blob.vercel-storage.com",
      },
      {
        protocol: "https",
        hostname: "**.cdninstagram.com",
      },
      {
        protocol: "https",
        hostname: "**.fbcdn.net",
      },
    ],
  },
};

export default nextConfig;
