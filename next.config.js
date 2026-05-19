

const nextConfig = {
  images: {
    // Allow product images from common CDN hostnames seen in the JSON data.
    // Add any additional hosts your product images are served from.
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
      // Wildcard for any other https image source (disable in strict production)
      { protocol: "https", hostname: "**" },
    ],
  },
};

module.exports = nextConfig;
