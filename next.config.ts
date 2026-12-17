import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // E2E runs its own server beside a dev one; a separate build dir avoids the dev lock.
  distDir: process.env.JARD_DIST ?? ".next",
  serverExternalPackages: ["@libsql/client", "libsql", "web-push"],
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
