"use client"

import { usePathname } from "next/navigation"
import Script from "next/script"

/** Visits, for our own numbers. Not on a page that a private link opens: its address is what opens it. */
export function Analytics() {
  if (["/ride", "/ride/browser", "/lessons/waiver"].includes(usePathname())) return null
  return (
    <>
      <Script src="https://www.googletagmanager.com/gtag/js?id=G-GYT3N2Z7CW" strategy="afterInteractive" />
      <Script id="google-analytics" strategy="afterInteractive">
        {`
          window.dataLayer = window.dataLayer || [];
          function gtag(){dataLayer.push(arguments);}
          gtag('js', new Date());
          gtag('consent', 'default', {
            analytics_storage: 'granted',
            ad_storage: 'denied',
          });
          gtag('config', 'G-GYT3N2Z7CW');
        `}
      </Script>
    </>
  )
}
