/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    // Portfolio photography is local under /public/images. Admin media may
    // also live on Vercel Blob when BLOB_READ_WRITE_TOKEN is set.
    minimumCacheTTL: 60 * 60 * 24 * 30,
    remotePatterns: [
      {
        protocol: "https",
        hostname: "*.public.blob.vercel-storage.com",
      },
    ],
  },
  // Films, photos and code of the public website. site.js and site.css carry a
  // version in their address, so visitors always get the newest one.
  async headers() {
    return [
      {
        source: "/s/:path*",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=86400, stale-while-revalidate=604800",
          },
        ],
      },
    ];
  },
  compiler: {
    removeConsole: process.env.NODE_ENV === "production",
  },
};

export default nextConfig;
