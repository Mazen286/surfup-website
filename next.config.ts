import type { NextConfig } from "next"

const nextConfig: NextConfig = {
  async headers() {
    return [
      // Somebody accepts a waiver here: no other site may show these pages inside its own
      { source: "/ride/:path*", headers: [{ key: "Content-Security-Policy", value: "frame-ancestors 'none'" }] },
      { source: "/lessons/:path*", headers: [{ key: "Content-Security-Policy", value: "frame-ancestors 'none'" }] },
      // Says that /ride opens the app on an iPhone that has it. The file has no extension to tell what it is.
      { source: "/.well-known/apple-app-site-association", headers: [{ key: "Content-Type", value: "application/json" }] },
    ]
  },
  async redirects() {
    return [
      // Marketing QR codes are printed as www.surfupapp.com/q/{code}; this hops
      // to the SurfUp API, which logs the scan and redirects to the code's
      // editable destination URL. Temporary (307) so the hop is never cached.
      {
        source: "/q/:code",
        destination: "https://surfup.azurewebsites.net/q/:code",
        permanent: false,
      },
      // The unsubscribe link of promo emails. Temporary for the same reason.
      {
        source: "/u/:token",
        destination: "https://surfup.azurewebsites.net/u/:token",
        permanent: false,
      },
      // Released app builds link to these older paths for the legal pages.
      { source: "/terms-of-service", destination: "/terms", permanent: true },
      { source: "/privacy-policy", destination: "/privacy", permanent: true },
    ]
  },
}

export default nextConfig
