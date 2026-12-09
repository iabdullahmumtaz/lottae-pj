import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  transpilePackages: ["rizzui"],
  serverExternalPackages: ["@prisma/client", "bcryptjs"],
  experimental: {
    optimizePackageImports: [
      "antd",
      "@ant-design/icons",
      "lucide-react",
      "rizzui",
      "framer-motion",
    ],
    // Keep client navigations warm so dashboard/?_rsc doesn't refetch every click
    staleTimes: {
      dynamic: 60,
      static: 300,
    },
  },
};

export default nextConfig;
