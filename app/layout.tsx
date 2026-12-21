import type { Metadata, Viewport } from "next";
import { Cormorant_Garamond, Great_Vibes, Inter } from "next/font/google";
import { couple } from "@/lib/event";
import "./globals.css";
import "./cover.css";
import "./story.css";

const serif = Cormorant_Garamond({ subsets: ["latin"], weight: ["400", "500", "600"], variable: "--font-serif", display: "swap" });
const script = Great_Vibes({ subsets: ["latin"], weight: "400", variable: "--font-script", display: "swap" });
const sans = Inter({ subsets: ["latin"], variable: "--font-sans", display: "swap" });

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://YOUR-SITE.vercel.app";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: `${couple} | Wedding`,
  description: "[Short site description]",
  openGraph: {
    siteName: `${couple} | Wedding`,
    images: [{ url: "/og.jpg", width: 1200, height: 630, alt: "Wedding invitation" }],
  },
  twitter: { card: "summary_large_image", images: ["/og.jpg"] },
  robots: { index: false, follow: false }, // private invitation
};

export const viewport: Viewport = { themeColor: "#f7f1e8", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${serif.variable} ${script.variable} ${sans.variable}`}>
      <body>{children}</body>
    </html>
  );
}
