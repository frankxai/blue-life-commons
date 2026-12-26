// next/image loader for the static export: Cloudflare Images resizes at request
// time, as the Vercel optimiser does. Enabled by images.url_transformations in
// wrangler.jsonc. onerror=redirect falls back to the original file for
// images on this site only; Cloudflare does not redirect to another host.
export default function cloudflareImageLoader({ src, width, quality = 75 }) {
  const source = src.replace(/^\//, "")
  return `/cdn-cgi/image/width=${width},quality=${quality},fit=scale-down,format=webp,onerror=redirect/${source}`
}
