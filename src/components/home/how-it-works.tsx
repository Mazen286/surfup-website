import Image from "next/image"
import Link from "next/link"
import { FadeIn } from "@/components/shared/fade-in"

const STEPS = [
  {
    title: "Snag",
    description: "Tap a SurfPod on the map, then the board you want.",
    image: "/images/steps/snag.png",
    alt: "SurfUp app showing the boards at a station",
  },
  {
    title: "Surf",
    description: "Grab your surfboard and hit the water. No reservations, no paperwork.",
    image: "/images/steps/surf.png",
    alt: "SurfUp app showing an active surfboard rental in progress",
  },
  {
    title: "Shaka",
    description: "Put your board back in the same slot and end your rental in the app.",
    image: "/images/steps/shaka.png",
    alt: "SurfUp app showing the receipt after a rental",
  },
]

export function HowItWorks() {
  return (
    <section id="how-it-works" className="bg-white py-24 sm:py-32">
      <div className="mx-auto max-w-7xl px-6">
        <FadeIn>
          <p className="text-center text-sm font-semibold uppercase tracking-widest text-surf-500">
            How It Works
          </p>
          <h2 className="mx-auto mt-3 max-w-2xl text-center text-3xl font-bold text-ocean-950 sm:text-4xl">
            Rent a Surfboard in Seconds
          </h2>
        </FadeIn>

        <div className="mt-16 grid gap-12 sm:grid-cols-3">
          {STEPS.map((step, i) => (
            <FadeIn key={step.title} delay={i * 150}>
              <div className="text-center">
                <div className="mx-auto w-56 max-w-full overflow-hidden rounded-3xl shadow-lg">
                  <Image
                    src={step.image}
                    alt={step.alt}
                    width={400}
                    height={800}
                    sizes="224px"
                    className="h-auto w-full"
                  />
                </div>
                <h3 className="mt-6 text-xl font-bold text-ocean-950">
                  {step.title}
                </h3>
                <p className="mt-2 leading-relaxed text-ocean-700">
                  {step.description}
                </p>
              </div>
            </FadeIn>
          ))}
        </div>

        <FadeIn delay={450}>
          <div className="mt-12 text-center">
            <Link
              href="/download"
              className="inline-block text-base font-semibold text-surf-500 transition-colors hover:text-surf-600"
            >
              Download the app &rarr;
            </Link>
          </div>
        </FadeIn>
      </div>
    </section>
  )
}
