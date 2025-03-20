import type { NextConfig } from "next";
import { env } from "process";

const nextConfig: NextConfig = {
  // reactStrictMode: false,
};

module.exports = {
  env: {
    API_HOST_URL: env.API_HOST_URL,
    SOCKET_HOST_URL: env.SOCKET_HOST_URL,
  },
}

export default nextConfig;
