import type { NextConfig } from "next";

/**
 * Static export: `npm run build` writes plain HTML/CSS/JS to `out/`.
 * No Next.js server is needed; any static host (e.g. Cloudflare Pages) can serve it.
 * Server-only features (rewrites, redirects, headers, API routes, image optimisation)
 * are not available in this mode: see README.md, "Known limitations".
 */
const nextConfig: NextConfig = {
  output: "export",
  // Every page is a folder with index.html (/services/ -> out/services/index.html),
  // which conventional static hosts serve without extra configuration.
  trailingSlash: true,
  // The built-in image optimiser needs a server. Images are already hand-sized WebP.
  images: { unoptimized: true },
  reactStrictMode: true,
  // Do not let `next dev` write AGENTS.md into the project (keeps the working tree clean).
  // The version-matched Next.js docs remain available at node_modules/next/dist/docs/.
  agentRules: false,
};

export default nextConfig;
