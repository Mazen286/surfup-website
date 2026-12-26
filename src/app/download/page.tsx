import type { Metadata } from "next"
import Image from "next/image"
import { COMPANY_NAME, SITE_URL, OG_IMAGE } from "@/lib/constants"
import { StationMapCanvas } from "@/components/station-map/station-map-canvas"
import { StoreButtons } from "@/components/download/store-buttons"

export const metadata: Metadata = {
  title: "Download the SurfUp App",
  description:
    "Get the SurfUp app for iPhone or Android. Rent surfboards from SurfPod stations in Hawaii. Open early till late, every day.",
  alternates: { canonical: "/download" },
  openGraph: {
    type: "website",
    locale: "en_US",
    siteName: COMPANY_NAME,
    title: "Download the SurfUp App",
    description:
      "Get the SurfUp app for iPhone or Android. Rent surfboards from SurfPod stations in Hawaii.",
    url: `${SITE_URL}/download`,
    images: [OG_IMAGE],
  },
  twitter: {
    card: "summary_large_image",
    site: "@surfupapp",
    title: "Download the SurfUp App",
    description:
      "Rent surfboards in seconds. Download SurfUp for iPhone or Android.",
    images: ["/images/og-default.jpg"],
  },
}

const STEPS = [
  {
    title: "Download",
    description: "Get the free SurfUp app from the App Store or Google Play.",
  },
  {
    title: "Find a SurfPod",
    description:
      "Open the map and locate the nearest station at your beach, resort, or campus.",
  },
  {
    title: "Snag & Surf",
    description:
      "Tap the board you want, confirm, and go. Put it back in the same slot when you're done.",
  },
]

export default function DownloadPage() {
  return (
    <>
      <section className="bg-ocean-950 pb-20 pt-32 sm:pb-28 sm:pt-40">
        <div className="mx-auto max-w-5xl px-6">
          <div className="grid items-center gap-12 lg:grid-cols-2">
            <div className="text-center lg:text-left">
              <h1 className="text-4xl font-extrabold text-white sm:text-5xl">
                Get the SurfUp App
              </h1>
              <p className="mt-6 max-w-xl text-lg text-white/90">
                Rent surfboards in seconds. Find a SurfPod near you, pick your
                board, and hit the water. Open early till late, every day. No
                reservations needed.
              </p>
              <StoreButtons />
            </div>
            <div className="flex justify-center">
              <Image
                src="/images/steps/snag.png"
                alt="SurfUp app showing the boards at a station"
                width={400}
                height={800}
                sizes="(min-width: 640px) 256px, 224px"
                className="h-auto w-56 rounded-3xl drop-shadow-2xl sm:w-64"
              />
            </div>
          </div>
        </div>
      </section>

      <section className="bg-white py-20 sm:py-24">
        <div className="mx-auto max-w-7xl px-6">
          <h2 className="text-center text-2xl font-bold text-ocean-950 sm:text-3xl">
            SurfPod Stations Near You
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-center text-ocean-700">
            Tap a station to see live board availability and rental prices -
            the same view you get in the app.
          </p>
          <div className="mt-12">
            <StationMapCanvas />
          </div>
        </div>
      </section>

      <section className="bg-white pb-20 sm:pb-24">
        <div className="mx-auto max-w-4xl px-6">
          <h2 className="text-center text-2xl font-bold text-ocean-950 sm:text-3xl">
            How It Works
          </h2>
          <div className="mt-12 grid gap-8 sm:grid-cols-3">
            {STEPS.map((step, i) => (
              <div key={step.title} className="text-center">
                <div className="mx-auto flex size-10 items-center justify-center rounded-full bg-surf-500 text-sm font-bold text-white">
                  {i + 1}
                </div>
                <h3 className="mt-3 text-lg font-bold text-ocean-950">
                  {step.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-ocean-700">
                  {step.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  )
}
