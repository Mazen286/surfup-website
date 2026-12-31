import type { Metadata } from "next"
import { WaiverPage } from "@/components/lessons/on-this-device"

export const metadata: Metadata = {
  title: "Waiver for Your Surf Lesson",
  // What a message shows under the link
  description: "Read and accept it before the lesson. It takes a minute.",
  robots: { index: false, follow: false },
}

export default function LessonWaiverPage() {
  return (
    <div className="min-h-[60vh] pt-16">
      <WaiverPage />
    </div>
  )
}
