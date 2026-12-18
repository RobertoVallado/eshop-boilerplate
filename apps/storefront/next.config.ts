import path from "node:path"
import type { NextConfig } from "next"

// STATIC_EXPORT=1 builds the mock demo as plain files for GitHub Pages (out/).
// PAGES_BASE_PATH is the repo path on GitHub Pages, e.g. /lingerie-shop-demo
const isExport = process.env.STATIC_EXPORT === "1"
const repoRoot = path.resolve(process.cwd(), "../..") // data/catalog.json lives at the repo root

const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "X-Frame-Options", value: "DENY" },
  // A strict CSP with nonces is added with the production build (phase 1); Next's dev server needs inline scripts.
]

const config: NextConfig = {
  poweredByHeader: false,
  turbopack: { root: repoRoot },
  outputFileTracingRoot: repoRoot,
  ...(isExport
    ? {
        output: "export",
        trailingSlash: true,
        basePath: process.env.PAGES_BASE_PATH || "",
        images: { unoptimized: true },
      }
    : {
        async headers() {
          return [{ source: "/(.*)", headers: securityHeaders }]
        },
      }),
}

export default config
