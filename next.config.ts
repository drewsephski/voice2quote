import type { NextConfig } from "next"

const nextConfig: NextConfig = {
  turbopack: { root: import.meta.dirname },
  // Logo uploads go through a Server Action: 2 MB files plus multipart overhead.
  experimental: { serverActions: { bodySizeLimit: "3mb" } },
}

export default nextConfig
