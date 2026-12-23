// scripts/build-cloudflare.mjs sets STATIC_EXPORT=1. Vercel never does, so the
// Vercel build stays a normal `next build`.
const staticExport = process.env.STATIC_EXPORT === "1"

/** @type {import('next').NextConfig} */
const nextConfig = {
  ...(staticExport ? { output: "export" } : {}),
  images: {
    ...(staticExport
      ? { loader: "custom", loaderFile: "./cloudflare/image-loader.mjs" }
      : {}),
    remotePatterns: [
      {
        protocol: "https",
        hostname: "7xuojupgkl56rqhi.public.blob.vercel-storage.com",
      },
      {
        protocol: "https",
        hostname: "commons.wikimedia.org",
        pathname: "/wiki/Special:FilePath/**",
      },
    ],
  },
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(), geolocation=()",
          },
          // Vercel adds this by itself; Cloudflare does not.
          { key: "Strict-Transport-Security", value: "max-age=63072000" },
        ],
      },
    ]
  },
}

export default nextConfig
