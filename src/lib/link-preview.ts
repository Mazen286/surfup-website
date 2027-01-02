import type { Metadata } from "next"
import { COMPANY_NAME } from "./constants"

/** What a message shows under a link that riders send to their friends. No words in the picture: the title is right below it. */
export const linkPreview = (title: string, picture: string, alt: string): Pick<Metadata, "openGraph" | "twitter"> => ({
  openGraph: { type: "website", locale: "en_US", siteName: COMPANY_NAME, title, images: [{ url: picture, width: 1200, height: 630, alt }] },
  twitter: { card: "summary_large_image", site: "@surfupapp", title, images: [picture] },
})
