import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // Pin the Turbopack workspace root to this project so lockfiles in parent
  // folders (e.g. the user's home directory) are never picked up.
  turbopack: { root: process.cwd() },
};

export default nextConfig;
