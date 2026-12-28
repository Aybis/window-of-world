import type { NextConfig } from "next";
import { defaultLocale } from "./app/i18n/config";

const nextConfig: NextConfig = {
  // Every route lives under /[locale], so `app/[locale]/layout.tsx` is the root
  // layout and there is no page at `/`. Send bare visits to the default
  // language. (Accept-Language negotiation would need middleware, which the
  // Cloudflare/vinext target does not run — the in-app switcher covers it.)
  async redirects() {
    // Addresses from before the storybook, `?specimen=` links included.
    const moved: Record<string, string> = {
      "world/ground-animals": "animals", "world/sea-animals": "ocean", "world/sea-life": "ocean",
      "world/night-animals": "night", "world/night-life": "night", "world/planets": "space", "world/astrology": "space",
      "world/anatomy": "body", "world/seeds": "plants", animals: "animals", plants: "plants",
    };
    const specimen = [{ type: "query" as const, key: "specimen", value: "(?<thing>[a-z0-9-]+)" }];
    const here = ["animals", "ocean", "night", "space", "plants", "fruits", "vehicles"].map((c) => [`world/${c}`, c]);
    return [
      { source: "/", destination: `/${defaultLocale}`, permanent: false },
      ...[...Object.entries(moved), ...here].map(([from, to]) => ({
        source: `/:locale/${from}`, has: specimen, destination: `/:locale/world/${to}/:thing`, permanent: false,
      })),
      ...Object.entries(moved).filter(([from, to]) => from !== `world/${to}`).map(([from, to]) => ({
        source: `/:locale/${from}`, destination: `/:locale/world/${to}`, permanent: false,
      })),
    ];
  },
  async headers() {
    const immutable = [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }];
    return [
      // Rebuilt under the same names, so let browsers check again after a day.
      { source: "/book/:path*", headers: [{ key: "Cache-Control", value: "public, max-age=86400, stale-while-revalidate=2592000" }] },
      { source: "/worlds/:path*", headers: immutable },
      { source: "/atlas/:path*", headers: immutable },
      { source: "/models/:path*", headers: immutable },
      { source: "/seeds/:path*", headers: immutable },
      { source: "/draco/:path*", headers: immutable },
      { source: "/basis/:path*", headers: immutable },
    ];
  },
};

export default nextConfig;
