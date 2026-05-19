import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "**.supabase.co" },
      { protocol: "https", hostname: "**.supabase.storage" },
      { protocol: "https", hostname: "i.imgur.com" },
      { protocol: "https", hostname: "**.cloudinary.com" },
      { protocol: "https", hostname: "**.jumia.com" },
      { protocol: "https", hostname: "**.kilimall.com" },
      { protocol: "https", hostname: "**.buycheap.co.ke" },
      { protocol: "https", hostname: "**.amazon.com" },
      { protocol: "https", hostname: "**.fragrantica.com" },
      { protocol: "https", hostname: "**" },
    ],
  },
};

export default nextConfig;
