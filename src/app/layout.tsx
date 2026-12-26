import type { Metadata } from "next"
import Script from "next/script"
import { Geist, Geist_Mono } from "next/font/google"
import { Navbar } from "@/components/layout/navbar"
import { Footer } from "@/components/layout/footer"
import { COMPANY_NAME, SITE_URL, COMPANY_EMAIL, OG_IMAGE, APP_STORE_URL, PLAY_STORE_URL } from "@/lib/constants"
import "./globals.css"

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
})

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
})

export const metadata: Metadata = {
  title: {
    default: `${COMPANY_NAME} | Automated Surfboard Rentals in Hawaii`,
    template: `%s | ${COMPANY_NAME}`,
  },
  description:
    "Rent a surfboard in seconds with SurfUp. Find a SurfPod station near you in Hawaii, pick a board in the app, and go. Open early till late, every day.",
  metadataBase: new URL(SITE_URL),
  openGraph: {
    type: "website",
    locale: "en_US",
    siteName: COMPANY_NAME,
    images: [OG_IMAGE],
  },
  twitter: {
    card: "summary_large_image",
    site: "@surfupapp",
    images: ["/images/og-default.jpg"],
  },
}

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": `${SITE_URL}/#organization`,
      name: COMPANY_NAME,
      url: SITE_URL,
      logo: `${SITE_URL}/images/logo.png`,
      email: COMPANY_EMAIL,
      description:
        "Automated surfboard rental stations in Hawaii. Rent a board with the SurfUp app. Open early till late, every day.",
      foundingDate: "2018",
      areaServed: [
        { "@type": "State", name: "Hawaii" },
      ],
      sameAs: [
        "https://www.instagram.com/surfupapp",
        "https://www.facebook.com/surfupapp",
        "https://twitter.com/surfupapp",
      ],
    },
    {
      "@type": "LocalBusiness",
      "@id": `${SITE_URL}/#localbusiness`,
      name: COMPANY_NAME,
      url: SITE_URL,
      image: `${SITE_URL}/images/og-default.jpg`,
      email: COMPANY_EMAIL,
      description:
        "Self-service surfboard rental stations at beaches, resorts, and campuses in Hawaii. Open early till late, every day.",
      priceRange: "$$",
      address: {
        "@type": "PostalAddress",
        addressLocality: "San Diego",
        addressRegion: "CA",
        addressCountry: "US",
      },
      openingHoursSpecification: {
        "@type": "OpeningHoursSpecification",
        dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"],
        opens: "05:00",
        closes: "22:00",
      },
      areaServed: ["Hawaii"],
      parentOrganization: { "@id": `${SITE_URL}/#organization` },
    },
    {
      "@type": "Service",
      "@id": `${SITE_URL}/#service`,
      name: "Surfboard Rental",
      provider: { "@id": `${SITE_URL}/#organization` },
      serviceType: "Surfboard Rental",
      description:
        "Automated self-service surfboard rentals from SurfPod stations. Pick a board in the app and surf. Open early till late, every day, with no reservations needed.",
      areaServed: ["Hawaii"],
    },
    {
      "@type": "WebSite",
      "@id": `${SITE_URL}/#website`,
      name: COMPANY_NAME,
      url: SITE_URL,
    },
    {
      "@type": "WebPage",
      "@id": `${SITE_URL}/#webpage`,
      url: SITE_URL,
      name: `${COMPANY_NAME} | Automated Surfboard Rentals in Hawaii`,
      isPartOf: { "@id": `${SITE_URL}/#website` },
      about: { "@id": `${SITE_URL}/#organization` },
    },
    {
      "@type": "MobileApplication",
      "@id": `${SITE_URL}/#app`,
      name: "SurfUp",
      url: `${SITE_URL}/download`,
      operatingSystem: "iOS, Android",
      applicationCategory: "LifestyleApplication",
      description:
        "Rent surfboards instantly from automated SurfPod stations. Find a station, pick a board, and go.",
      offers: {
        "@type": "Offer",
        price: "0",
        priceCurrency: "USD",
      },
      downloadUrl: [APP_STORE_URL, PLAY_STORE_URL],
    },
    {
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
      ],
    },
  ],
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      </head>
      <body className="min-h-full flex flex-col overflow-x-hidden bg-background text-foreground">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-md focus:bg-surf-500 focus:px-4 focus:py-2 focus:text-white"
        >
          Skip to main content
        </a>
        <Navbar />
        <main id="main-content" className="flex-1">
          {children}
        </main>
        <Footer />
        <Script
          src="https://www.googletagmanager.com/gtag/js?id=G-GYT3N2Z7CW"
          strategy="afterInteractive"
        />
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
      </body>
    </html>
  )
}
