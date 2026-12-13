import type { NextConfig } from "next";

const isDev = process.env.NODE_ENV === "development";

/**
 * Content Security Policy: the page may only load its own scripts, styles, images, video and
 * fonts, plus the Google Maps embed in the contact section; it may not be framed by any site.
 *
 * 'unsafe-inline' scripts are needed because the page is prerendered (cacheComponents) and
 * Next.js inlines its startup data; nonce-based CSP would force every request to be rendered
 * on the server. The site renders no user-supplied content, so there is no XSS entry point
 * for that allowance to widen. Development also needs eval (React debugging) and the
 * hot-reload websocket. See SECURITY.md.
 */
const contentSecurityPolicy = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "media-src 'self' blob:",
  "font-src 'self'",
  `connect-src 'self'${isDev ? " ws: wss:" : ""}`,
  "frame-src https://www.google.com https://maps.google.com",
  "worker-src 'self' blob:",
  "manifest-src 'self'",
  "object-src 'none'",
  "base-uri 'none'",
  "form-action 'self'",
  "frame-ancestors 'none'",
].join("; ");

const securityHeaders = [
  { key: "Content-Security-Policy", value: contentSecurityPolicy },
  // Over HTTPS, browsers keep using HTTPS for two years (ignored on plain HTTP).
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" },
  // No framing (clickjacking), for browsers that predate frame-ancestors.
  { key: "X-Frame-Options", value: "DENY" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=(), payment=(), usb=()",
  },
  // Other windows (e.g. a page that opened this one) get no handle on this page.
  { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
  // Other sites cannot embed this site's images and videos (hotlinking).
  { key: "Cross-Origin-Resource-Policy", value: "same-origin" },
];

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  // Don't announce the framework and version in every response.
  poweredByHeader: false,
  images: {
    // The optimizer only works on the site's own photos, without query strings, at one
    // quality, so bots cannot make it process arbitrary files or endless variants.
    localPatterns: [
      { pathname: "/images/**", search: "" },
      { pathname: "/media/**", search: "" },
    ],
    qualities: [75],
    // Optimized variants are kept for 31 days instead of being remade every 4 hours.
    minimumCacheTTL: 2_678_400,
  },
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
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
