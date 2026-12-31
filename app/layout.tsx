// app/layout.tsx
import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { SITE } from "@/lib/site";

const saira = localFont({ src: "./fonts/saira.woff2", variable: "--font-saira", weight: "100 900" });
const publicSans = localFont({ src: "./fonts/public-sans.woff2", variable: "--font-public-sans", weight: "100 900" });

const shareImage = { url: "/og-image.png", width: 1200, height: 630, alt: "Three Eagles Forge: three eagles in flight" };

export const metadata: Metadata = {
  title: { default: SITE.name, template: `%s | ${SITE.name}` },
  description: SITE.description,
  metadataBase: new URL(SITE.url),
  openGraph: { type: "website", title: SITE.name, description: SITE.description, siteName: SITE.name, images: [shareImage] },
  twitter: { card: "summary_large_image", creator: "@3EF_Studio" },
  alternates: { types: { "application/rss+xml": "/feed.xml" } },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${saira.variable} ${publicSans.variable}`}>
      <body className="min-h-screen bg-background text-foreground antialiased">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-2 focus:z-50 focus:bg-white focus:px-4 focus:py-2 focus:text-ink"
        >
          Skip to content
        </a>
        <Header />
        <main id="main">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
