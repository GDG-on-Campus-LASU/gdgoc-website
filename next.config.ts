import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    /**
     * Photos uploaded through the API live in Cloudinary, so next/image has to
     * be told that host is allowed — it refuses to optimise an arbitrary
     * remote URL, which is what stops a stored value from turning the image
     * optimiser into an open proxy.
     *
     * Seeded members still point at files in /public and need no entry here.
     */
    remotePatterns: [
      {
        protocol: "https",
        hostname: "res.cloudinary.com",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "lh3.googleusercontent.com",
        pathname: "/**",
      },
    ],
  },
};

export default nextConfig;
