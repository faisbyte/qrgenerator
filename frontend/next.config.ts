import type { NextConfig } from "next";

const backend = process.env.BACKEND_URL ?? "http://127.0.0.1:8000";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  experimental: {
    // Next buffers request bodies up to this size, rewrites included (default 10mb).
    // The backend enforces the real upload limit (25 MB), this just has to sit above it.
    proxyClientMaxBodySize: "30mb",
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  // The Python backend does the work. Proxying keeps everything on one origin, so no CORS.
  async rewrites() {
    return [
      { source: "/api/:path*", destination: `${backend}/api/:path*` },
      { source: "/f/:path*", destination: `${backend}/f/:path*` },
    ];
  },
};

export default nextConfig;
