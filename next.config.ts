import type { NextConfig } from "next";
import { defaultLocale } from "./app/i18n/config";

const nextConfig: NextConfig = {
  // Every route lives under /[locale], so `app/[locale]/layout.tsx` is the root
  // layout and there is no page at `/`. Send bare visits to the default
  // language. (Accept-Language negotiation would need middleware, which the
  // Cloudflare/vinext target does not run — the in-app switcher covers it.)
  async redirects() {
    return [{ source: "/", destination: `/${defaultLocale}`, permanent: false }];
  },
  async headers() {
    const immutable = [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }];
    return [
      { source: "/worlds/:path*", headers: immutable },
      { source: "/atlas/:path*", headers: immutable },
      { source: "/assets/:path*", headers: immutable },
      { source: "/models/:path*", headers: immutable },
      { source: "/seeds/:path*", headers: immutable },
      { source: "/draco/:path*", headers: immutable },
      { source: "/basis/:path*", headers: immutable },
    ];
  },
};

export default nextConfig;
