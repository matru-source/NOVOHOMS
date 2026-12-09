import type { Metadata, Viewport } from "next";
import Script from "next/script";
import "./globals.css";
import { SiteShell } from "@/components/SiteShell";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  themeColor: "#102d27",
};

export const metadata: Metadata = {
  metadataBase: new URL("https://novohoms.com"),
  title: {
    default: "NOVOHOMS — Spaces That Move You Forward | Real Estate Advisory Bhubaneswar",
    template: "%s | NOVOHOMS",
  },
  description:
    "A modern real estate advisory platform for residential, commercial, land and investment opportunities in Bhubaneswar, Odisha.",
  keywords: [
    "real estate Bhubaneswar",
    "property advisory Bhubaneswar",
    "luxury apartments Bhubaneswar",
    "commercial real estate Bhubaneswar",
    "residential plots Bhubaneswar",
    "Saheed Nagar real estate",
    "property investment Odisha",
    "flats in Bhubaneswar",
    "NOVOHOMS",
  ],
  authors: [{ name: "NOVOHOMS Advisory", url: "https://novohoms.com" }],
  creator: "NOVOHOMS",
  publisher: "NOVOHOMS",
  formatDetection: {
    telephone: true,
    address: true,
    email: true,
  },
  alternates: {
    canonical: "./",
  },
  openGraph: {
    title: "NOVOHOMS — Spaces That Move You Forward",
    description:
      "A modern real estate advisory platform for residential, commercial, land and investment opportunities in Bhubaneswar, Odisha.",
    url: "https://novohoms.com",
    siteName: "NOVOHOMS",
    locale: "en_IN",
    type: "website",
    images: [
      {
        url: "/og-image.jpg",
        width: 1200,
        height: 630,
        alt: "NOVOHOMS — Spaces That Move You Forward",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "NOVOHOMS — Spaces That Move You Forward",
    description:
      "A modern real estate advisory platform for residential, commercial, land and investment opportunities in Bhubaneswar.",
    images: ["/og-image.jpg"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  icons: {
    icon: [
      { url: "/favicon.png?v=2", type: "image/png" },
      { url: "/favicon.svg?v=2", type: "image/svg+xml" },
    ],
    shortcut: "/favicon.png?v=2",
    apple: "/apple-icon.png?v=2",
  },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": ["RealEstateAgent", "LocalBusiness"],
      "@id": "https://novohoms.com/#organization",
      name: "NOVOHOMS",
      legalName: "NOVOHOMS Real Estate Advisory",
      url: "https://novohoms.com",
      logo: "https://novohoms.com/novohoms-logo-full.png",
      image: "https://novohoms.com/og-image.jpg",
      description:
        "Premier real estate advisory platform specializing in luxury residences, commercial developments, and strategic land investments in Bhubaneswar, Odisha.",
      telephone: "+919777958275",
      email: "hello@novohoms.com",
      address: {
        "@type": "PostalAddress",
        streetAddress: "Saheed Nagar",
        addressLocality: "Bhubaneswar",
        addressRegion: "Odisha",
        postalCode: "751007",
        addressCountry: "IN",
      },
      geo: {
        "@type": "GeoCoordinates",
        latitude: 20.2907,
        longitude: 85.8456,
      },
      openingHoursSpecification: [
        {
          "@type": "OpeningHoursSpecification",
          dayOfWeek: [
            "Monday",
            "Tuesday",
            "Wednesday",
            "Thursday",
            "Friday",
            "Saturday",
          ],
          opens: "09:00",
          closes: "19:00",
        },
      ],
      sameAs: [
        "https://www.instagram.com/novohoms",
        "https://www.facebook.com/share/1E3umubzjQ/",
        "https://www.linkedin.com/company/novohoms/",
      ],
      areaServed: [
        {
          "@type": "City",
          name: "Bhubaneswar",
        },
        {
          "@type": "AdministrativeArea",
          name: "Odisha",
        },
      ],
      priceRange: "$$$",
    },
    {
      "@type": "WebSite",
      "@id": "https://novohoms.com/#website",
      url: "https://novohoms.com",
      name: "NOVOHOMS",
      publisher: {
        "@id": "https://novohoms.com/#organization",
      },
      description:
        "Modern real estate advisory for residential, commercial, land and investment opportunities in Bhubaneswar.",
      inLanguage: "en-IN",
    },
  ],
};

const META_PIXEL_ID = "1083923894436699";
const GA_ID = process.env.NEXT_PUBLIC_GA_ID || "";
const GOOGLE_ADS_ID = process.env.NEXT_PUBLIC_GOOGLE_ADS_ID || "";
const GTM_ID = process.env.NEXT_PUBLIC_GTM_ID || "";
const PRIMARY_GTAG_ID = GA_ID || GOOGLE_ADS_ID;

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        {/* Meta Pixel Base Code */}
        <Script id="meta-pixel" strategy="afterInteractive">
          {`!function(f,b,e,v,n,t,s)
{if(f.fbq)return;n=f.fbq=function(){n.callMethod?
n.callMethod.apply(n,arguments):n.queue.push(arguments)};
if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';
n.queue=[];t=b.createElement(e);t.async=!0;
t.src=v;s=b.getElementsByTagName(e)[0];
s.parentNode.insertBefore(t,s)}(window, document,'script',
'https://connect.facebook.net/en_US/fbevents.js');
fbq('init', '${META_PIXEL_ID}');
fbq('track', 'PageView');`}
        </Script>
        {/* Google Analytics 4 / Google Ads */}
        {PRIMARY_GTAG_ID && (
          <>
            <Script
              src={`https://www.googletagmanager.com/gtag/js?id=${PRIMARY_GTAG_ID}`}
              strategy="afterInteractive"
            />
            <Script id="google-gtag" strategy="afterInteractive">
              {`window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
gtag('js', new Date());
${GA_ID ? `gtag('config', '${GA_ID}');` : ""}
${GOOGLE_ADS_ID ? `gtag('config', '${GOOGLE_ADS_ID}');` : ""}`}
            </Script>
          </>
        )}
        {/* Google Tag Manager (Optional) */}
        {GTM_ID && (
          <Script id="google-gtm" strategy="afterInteractive">
            {`(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':
new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],
j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src=
'https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);
})(window,document,'script','dataLayer','${GTM_ID}');`}
          </Script>
        )}
      </head>
      <body>
        <noscript>
          <img
            height="1"
            width="1"
            style={{ display: "none" }}
            src={`https://www.facebook.com/tr?id=${META_PIXEL_ID}&ev=PageView&noscript=1`}
            alt=""
          />
        </noscript>
        {GTM_ID && (
          <noscript>
            <iframe
              src={`https://www.googletagmanager.com/ns.html?id=${GTM_ID}`}
              height="0"
              width="0"
              style={{ display: "none", visibility: "hidden" }}
            />
          </noscript>
        )}
        <SiteShell>{children}</SiteShell>
      </body>
    </html>
  );
}
