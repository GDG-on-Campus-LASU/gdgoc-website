import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  experimental: {
    agentFeedback: true,
    serverActions: { bodySizeLimit: "2200kb" },
  },
  images: {
    // Team photos uploaded through the chapter API, and Google account pictures in the blog editor.
    remotePatterns: [
      { protocol: "https", hostname: "res.cloudinary.com", pathname: "/dwjbjc1r9/**" },
      { protocol: "https", hostname: "lh3.googleusercontent.com", pathname: "/**" },
    ],
  },
  // Addresses used by gdgoc-website, and this site's earlier blog form.
  async redirects() {
    return [
      { source: "/team", destination: "/teams", permanent: true },
      { source: "/team/submit", destination: "/teams/submit", permanent: true },
      { source: "/join", destination: "/#join", permanent: true },
      { source: "/communities", destination: "/tracks", permanent: true },
      { source: "/blog/submit", destination: "/blog/write", permanent: true },
    ];
  },
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
