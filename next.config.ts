import type { NextConfig } from "next";

const isProd = process.env.NODE_ENV === "production";

// Local backend origins, allowed only outside production.
const DEV_MEDIA_ORIGINS = isProd ? "" : " http://localhost:* http://127.0.0.1:*";

// script-src/style-src 'unsafe-inline' is kept for Next's own inline
// bootstrap scripts and CSS-in-JS; there is no user-supplied HTML rendered
// on this app (no dangerouslySetInnerHTML), so this is not an XSS escape
// hatch for attacker-controlled content.
// The Style tab's phone preview frames the guest site's admin preview link
// (/invite/pv_…). The guest site allows only this origin to frame it.
const GUEST_ORIGIN = (() => {
  try {
    return new URL(process.env.NEXT_PUBLIC_GUEST_BASE_URL || "http://localhost:3001").origin;
  } catch {
    return "";
  }
})();

const CSP = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline'" + (isProd ? "" : " 'unsafe-eval'"),
  // Google Fonts stylesheet for the invitation-preview typefaces (see
  // app/layout.tsx) and the actual font files it references.
  "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
  // Uploaded media is served by the backend's /v1/media proxy — https in
  // prod; in dev it is http://localhost:4000 (STORAGE_DRIVER=local), which
  // `https:` alone blocks, so uploads "succeed" but never show.
  "img-src 'self' data: blob: https:" + DEV_MEDIA_ORIGINS,
  // Background-music preview (<audio>). Without this, media-src falls back
  // to default-src 'self' and blocks the backend-served file.
  "media-src 'self' blob: https:" + DEV_MEDIA_ORIGINS,
  "font-src 'self' data: https://fonts.gstatic.com",
  "connect-src 'self'",
  ...(GUEST_ORIGIN ? [`frame-src ${GUEST_ORIGIN}`] : []),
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
