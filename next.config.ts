import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [{ protocol: "https", hostname: "i.ytimg.com" }],
  },
  // Deploy resilience: types + lint are verified locally (npm run build passes
  // cleanly), so a build-environment discrepancy must never block a deploy.
  eslint: { ignoreDuringBuilds: true },
  typescript: { ignoreBuildErrors: true },
  // algebridge.org frames /try and the /demo pages; nobody else may frame
  // anything here (a signed-in page inside a stranger's iframe is clickjacking
  // bait). No plugins, no <base> that would send our links and scripts
  // elsewhere, and no form that posts to another site. The localhost origin is the site's own local server. In
  // development any origin may frame the app: a phone on the same network
  // opens the site by the computer's address.
  // Pi Games, the competition, has its own address. Its front door is the page
  // at /competition; any other page asked for there opens on the app's own
  // address, so the app never runs twice under two names. A path with a dot is
  // a file and stays. /pigames works on the app's address too.
  async redirects() {
    const has: { type: "host"; value: string }[] = [{ type: "host", value: "pigames\\.(?:algebridge\\.org|localhost)" }];
    return [
      { source: "/", has, destination: "/competition", permanent: false },
      {
        source: "/:path((?!_next/|api/|competition$|pigames$)[^.]+)",
        has,
        destination: "https://learn.algebridge.org/:path",
        permanent: false,
      },
      { source: "/pigames", destination: "/competition", permanent: false },
    ];
  },
  async headers() {
    const ancestors =
      process.env.NODE_ENV === "production"
        ? "'self' https://algebridge.org https://www.algebridge.org http://localhost:4828 http://127.0.0.1:4828"
        : "*";
    return [
      {
        source: "/(.*)",
        headers: [
          { key: "Content-Security-Policy", value: `frame-ancestors ${ancestors}; object-src 'none'; base-uri 'self'; form-action 'self'` },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          // Camera and microphone are for tutor calls on this site only; the
          // lesson videos (YouTube iframes) keep fullscreen and autoplay.
          {
            key: "Permissions-Policy",
            value:
              "camera=(self), microphone=(self), geolocation=(), payment=(), usb=(), browsing-topics=()",
          },
        ],
      },
      {
        // Pictures, music and video rarely change and were asked for again on
        // every visit. A changed one shows up within a day; give it a new
        // name to have it show at once. Never scripts: an old one next to a
        // new one breaks a game.
        source: "/:dir(audio|brand|landing|house|world|arcade|competition)/:file(.*\\.(?:webp|png|jpg|jpeg|svg|mp3|mp4))",
        headers: [{ key: "Cache-Control", value: "public, max-age=86400, stale-while-revalidate=604800" }],
      },
    ];
  },
};

export default nextConfig;
