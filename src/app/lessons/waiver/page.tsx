import type { Metadata } from "next"
import { WaiverPage } from "@/components/lessons/on-this-device"
import { linkPreview } from "@/lib/link-preview"

export const metadata: Metadata = {
  title: "Waiver for Your Surf Lesson",
  // What a message shows under the link
  description: "Read and accept it before the lesson. It takes a minute.",
  robots: { index: false, follow: false },
  ...linkPreview("Waiver for Your Surf Lesson", "/images/lessons/waiver-link.jpg", "A cartoon surfboard in sunglasses teaching a smaller one to stand on a board"),
}

export default function LessonWaiverPage() {
  return (
    <div className="min-h-[60vh] pt-16">
      <WaiverPage />
    </div>
  )
}
