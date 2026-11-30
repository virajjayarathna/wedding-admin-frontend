import type { NextConfig } from "next";

const isProd = process.env.NODE_ENV === "production";

// script-src/style-src 'unsafe-inline' is kept for Next's own inline
// bootstrap scripts and CSS-in-JS; there is no user-supplied HTML rendered
// on this app (no dangerouslySetInnerHTML), so this is not an XSS escape
// hatch for attacker-controlled content.
const CSP = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline'" + (isProd ? "" : " 'unsafe-eval'"),
  // Google Fonts stylesheet for the invitation-preview typefaces (see
  // app/layout.tsx) and the actual font files it references.
  "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
  "img-src 'self' data: https:",
  "font-src 'self' data: https://fonts.gstatic.com",
  "connect-src 'self'",
  "frame-ancestors 'none'",
  "base-uri 'self'",
  "form-action 'self'",
].join('; ');

const SECURITY_HEADERS = [
  { key: 'Content-Security-Policy', value: CSP },
  { key: 'X-Frame-Options', value: 'DENY' },
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
  ...(isProd ? [{ key: 'Strict-Transport-Security', value: 'max-age=63072000; includeSubDomains' }] : []),
];

const nextConfig: NextConfig = {
  // Dev-only on-screen route indicator — the "N" badge that otherwise sits
  // bottom-left, overlapping the sidebar's Sign Out button. Never rendered
  // outside `next dev`.
  devIndicators: false,
  async headers() {
    return [{ source: '/:path*', headers: SECURITY_HEADERS }];
  },
};

export default nextConfig;
