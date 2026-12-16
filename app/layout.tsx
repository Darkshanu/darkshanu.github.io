import type { Metadata, Viewport } from "next";
import "@/styles/globals.css";
import {
  ADSENSE_CLIENT_ID,
  GITHUB_URL,
  SITE_DESCRIPTION,
  SITE_NAME,
  SITE_TAGLINE,
  SITE_URL,
} from "@/lib/siteConfig";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#030712",
};

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: `${SITE_NAME} — ${SITE_TAGLINE}`,
    template: `%s | ${SITE_NAME}`,
  },
  description: SITE_DESCRIPTION,
  keywords: [
    "free DeepSeek R1 online no login",
    "Qwen 2.5 coder free online",
    "free AI video generator",
    "1 prompt reels maker",
    "AI shorts generator no login",
    "free AI image generator no watermark",
    "Hinglish to English translator AI",
    "Seedance 2.5 free alternative",
    "free AI cinema studio",
    "donghua 3D anime video generator",
    "AI video maker android apk",
    "free AI chat no API key",
    "Darkshanu",
    "Darkshanu AI Studio",
    "motion-graphics-skills",
    "web3-agent-skills",
    "RK4 spring physics generator",
    "kinetic typography SVG",
    "EVM wallet auditor",
    "free online developer tools",
  ],
  authors: [{ name: "Darkshanu", url: GITHUB_URL }],
  creator: "Darkshanu",
  publisher: "Darkshanu",
  alternates: {
    canonical: "/",
  },
  verification: {
    google: "AR0jOLxSvBjw8frVDSLbB4KFu4gPSIbXu89ldO1gI_s",
  },
  icons: {
    icon: "/icon.svg",
    apple: "/icon.svg",
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: SITE_NAME,
  },
  openGraph: {
    title: `${SITE_NAME} — ${SITE_TAGLINE}`,
    description: SITE_DESCRIPTION,
    url: SITE_URL,
    siteName: SITE_NAME,
    type: "website",
    locale: "en_US",
    images: [
      {
        url: "/og-cover.svg",
        width: 1200,
        height: 630,
        alt: `${SITE_NAME} — DeepSeek AI, Video Studio & 30 Free Tools`,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: `${SITE_NAME} — ${SITE_TAGLINE}`,
    description: SITE_DESCRIPTION,
    images: ["/og-cover.svg"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const adsenseClient = ADSENSE_CLIENT_ID.trim();

  return (
    <html lang="en" className="dark">
      {adsenseClient ? (
        <head>
          <meta name="google-adsense-account" content={adsenseClient} />
          <script
            async
            src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${adsenseClient}`}
            crossOrigin="anonymous"
          />
        </head>
      ) : null}
      <body className="antialiased pb-20 lg:pb-0">{children}</body>
    </html>
  );
}
