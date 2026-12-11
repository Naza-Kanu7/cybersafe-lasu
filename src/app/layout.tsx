import type { Metadata, Viewport } from "next";
import { Source_Sans_3, Source_Serif_4 } from "next/font/google";
import { Footer } from "@/components/layout/footer";
import { MotionPreferences } from "@/components/layout/motion-preferences";
import { Navbar } from "@/components/layout/navbar";
import { OfflineBanner } from "@/components/layout/offline-banner";
import { ServiceWorkerRegister } from "@/components/layout/service-worker-register";
import { siteDescription, siteName, siteUrl } from "@/lib/site";
import "./globals.css";

const sourceSans = Source_Sans_3({
  subsets: ["latin"],
  variable: "--font-source-sans",
  display: "swap",
});

const sourceSerif = Source_Serif_4({
  subsets: ["latin"],
  variable: "--font-source-serif",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: siteUrl(),
  title: {
    default: siteName,
    template: `%s | ${siteName}`,
  },
  description: siteDescription,
  applicationName: siteName,
  authors: [{ name: "Lagos State University" }],
  keywords: [
    "cybersecurity",
    "awareness training",
    "Lagos State University",
    "LASU",
    "phishing",
    "passwords",
  ],
  openGraph: {
    type: "website",
    locale: "en_NG",
    siteName,
    description: siteDescription,
    images: [{ url: "/lasu-logo.png", alt: "Lagos State University" }],
  },
  twitter: {
    card: "summary",
    description: siteDescription,
    images: ["/lasu-logo.png"],
  },
  robots: {
    index: true,
    follow: true,
  },
  appleWebApp: {
    capable: true,
    title: siteName,
    statusBarStyle: "default",
  },
  icons: {
    icon: [
      { url: "/icons/favicon-32.png", sizes: "32x32", type: "image/png" },
      { url: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: [{ url: "/icons/apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
  },
};

export const viewport: Viewport = {
  themeColor: "#0b3a6e",
  colorScheme: "light",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${sourceSans.variable} ${sourceSerif.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:absolute focus:top-3 focus:left-3 focus:z-50 focus:rounded-md focus:bg-card focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-foreground focus:outline-2 focus:outline-offset-2 focus:outline-ring"
        >
          Skip to content
        </a>
        <MotionPreferences>
          <div className="sticky top-0 z-40">
            <OfflineBanner />
            <Navbar />
          </div>
          <div id="main-content" tabIndex={-1} className="flex flex-1 flex-col outline-none">
            {children}
          </div>
          <Footer />
        </MotionPreferences>
        <ServiceWorkerRegister />
      </body>
    </html>
  );
}
