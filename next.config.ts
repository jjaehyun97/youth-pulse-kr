import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  outputFileTracingIncludes: {
    "/api/**": ["./research/**/*"],
    "/": ["./research/**/*"],
  },
};

export default nextConfig;
