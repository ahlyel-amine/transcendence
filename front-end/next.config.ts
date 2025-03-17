import type { NextConfig } from "next";
import { env } from "process";

const nextConfig: NextConfig = {
  // reactStrictMode: false,
};

module.exports = {
  env: {
    HOST_URL: env.HOST_URL,
  },
}

export default nextConfig;
