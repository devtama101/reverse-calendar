import type { Metadata } from "next";
import "./globals.css";

const baseUrl = "https://reverse-calendar.webartisan.id";

export const metadata: Metadata = {
  title: {
    default: "Reverse Calendar - Time Budget Tracker",
    template: "%s | Reverse Calendar",
  },
  description: "Track where your time actually goes. Set weekly time budgets, log activities, and get visual insights to improve your productivity. A free time tracking app for better time management.",
  keywords: [
    "time tracking app",
    "weekly time budget",
    "time management tracker",
    "reverse calendar",
    "productivity tracker",
    "time analytics",
    "weekly time report",
    "time logging",
    "budget tracker",
    "productivity tool",
  ],
  authors: [{ name: "Webartisan", url: "https://webartisan.id" }],
  creator: "Webartisan",
  publisher: "Webartisan",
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
  openGraph: {
    type: "website",
    locale: "en_US",
    url: baseUrl,
    title: "Reverse Calendar - Time Budget Tracker",
    description: "Track where your time actually goes. Set weekly time budgets, log activities, and get visual insights to improve your productivity.",
    siteName: "Reverse Calendar",
    images: [
      {
        url: `${baseUrl}/og-image.png`,
        width: 1200,
        height: 630,
        alt: "Reverse Calendar - Time Budget Tracker",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Reverse Calendar - Time Budget Tracker",
    description: "Track where your time actually goes. Set weekly time budgets, log activities, and get visual insights.",
    images: [`${baseUrl}/og-image.png`],
    creator: "@webartisan",
  },
  icons: {
    icon: "/favicon.ico",
    shortcut: "/favicon-16x16.png",
    apple: "/apple-touch-icon.png",
  },
  manifest: "/site.webmanifest",
  alternates: {
    canonical: baseUrl,
  },
  metadataBase: new URL(baseUrl),
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "WebApplication",
              name: "Reverse Calendar",
              description: "Track where your time actually goes. Set weekly time budgets, log activities, and get visual insights to improve your productivity.",
              url: baseUrl,
              applicationCategory: "ProductivityApplication",
              operatingSystem: "Web",
              offers: {
                "@type": "Offer",
                price: "0",
                priceCurrency: "USD",
              },
              featureList: [
                "Time tracking with categories",
                "Weekly budget setting",
                "Visual charts and analytics",
                "Weekly consistency score",
                "Time insights and recommendations",
              ],
            }),
          }}
        />
      </head>
      <body className="antialiased">{children}</body>
    </html>
  );
}
