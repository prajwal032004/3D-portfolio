import { PHASE_DEVELOPMENT_SERVER } from "next/constants.js";

/** @returns {import('next').NextConfig} */
export default (phase) => ({
  reactStrictMode: true,
  // Static files in /out: host anywhere (Vercel, Netlify, GitHub Pages, any server).
  output: "export",
  trailingSlash: true,
  images: { unoptimized: true },
  transpilePackages: ["three"],
  outputFileTracingRoot: import.meta.dirname,
  // Dev keeps its own cache, so `npm run build` never breaks a running `npm run dev`.
  ...(phase === PHASE_DEVELOPMENT_SERVER ? { distDir: ".next-dev" } : {}),
});
