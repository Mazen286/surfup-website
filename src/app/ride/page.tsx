import type { Metadata } from "next"
import { RidePage } from "@/components/ride/on-this-device"
import { linkPreview } from "@/lib/link-preview"

export const metadata: Metadata = {
  title: "Ready to Ride?",
  // What a message shows under the link
  description: "Your friend is renting you a surfboard. Say who's riding and read the waiver. It takes two minutes.",
  robots: { index: false, follow: false },
  ...linkPreview("Ready to Ride?", "/images/ride/link.jpg", "Two cartoon surfboards in sunglasses on the beach, one handing the other a white surfboard"),
}

export default function Ride() {
  return (
    <div className="min-h-[60vh] pt-16">
      <RidePage />
    </div>
  )
}
