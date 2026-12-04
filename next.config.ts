import type { NextConfig } from "next"

// TODO: When typescript-eslint and prettier-plugin-organize-imports support
// TypeScript 7 as the project default, switch to it and verify that `next build`
// alone rejects a type error. Then remove `bun run typecheck &&` from the build script.
const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "img.icons8.com",
      },
      {
        protocol: "https",
        hostname: "api.microlink.io",
      },
    ],
  },
  reactCompiler: true,
}

export default nextConfig
