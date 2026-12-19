import type { NextConfig } from "next";
import os from "node:os";

// industrial.ryanzhang.work serves the /industrial-design page as its root.
// One Next.js app, one Vercel deployment — the host header remaps the URL
// invisibly so the address bar stays on the subdomain. ryanzhang.work/
// industrial-design is collapsed into a 308 to keep one canonical URL.
const INDUSTRIAL_HOST = "industrial.ryanzhang.work";

const nextConfig: NextConfig = {
  turbopack: {
    // Point above both the worktree and the pnpm content store so Turbopack
    // finds `next/package.json` without walking into dot-directories like
    // `.claude/worktrees/` which it otherwise skips during auto-inference.
    root: os.homedir(),
  },
  // Images in /public are already web-sized webp files, so they are served
  // as-is. Vercel's image optimizer counted every width × quality variant
  // against the Hobby plan's monthly transformation quota and ran it out.
  images: {
    unoptimized: true,
  },
  // The standalone selection and its downloadable files are shared by URL.
  async headers() {
    return [
      {
        source: "/rdi/:path*",
        headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }],
      },
    ];
  },
  async rewrites() {
    return {
      beforeFiles: [
        {
          source: "/",
          has: [{ type: "host", value: INDUSTRIAL_HOST }],
          destination: "/industrial-design",
        },
      ],
      afterFiles: [],
      fallback: [],
    };
  },
  async redirects() {
    return [
      // Canonicalize the industrial deck to the subdomain. Any inbound link
      // to ryanzhang.work/industrial-design (hamburger nav, About page,
      // footer) lands on industrial.ryanzhang.work instead.
      {
        source: "/industrial-design",
        has: [{ type: "host", value: "ryanzhang.work" }],
        destination: "https://industrial.ryanzhang.work/",
        permanent: true,
      },
      {
        source: "/industrial-design",
        has: [{ type: "host", value: "www.ryanzhang.work" }],
        destination: "https://industrial.ryanzhang.work/",
        permanent: true,
      },
      // NOTE: Earlier this config tried to redirect any non-root path on
      // industrial.ryanzhang.work back to the apex, on the theory that the
      // subdomain should be one page only. That rule was too greedy — it
      // matched `/_next/static/**`, `/industrial/plate-*.png`, fonts, and
      // every other asset path, sending CSS/JS/image fetches to the apex
      // (which isn't even live yet). Result: the deck rendered unstyled.
      // Dropped entirely. If someone manually types industrial.ryanzhang.work
      // /about, they just see the main-site about page under the wrong
      // brand — minor cosmetic, acceptable.
    ];
  },
};

export default nextConfig;
