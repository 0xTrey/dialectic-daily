import type { Metadata } from "next";
import { GoogleAnalytics } from "@next/third-parties/google";
import { Manrope, Newsreader } from "next/font/google";
import Link from "next/link";

import { AdSlot } from "@/components/AdSlot";
import { Header } from "@/components/Header";
import { siteUrl } from "@/lib/site";

import "./globals.css";

const manrope = Manrope({
  variable: "--font-manrope",
  subsets: ["latin"],
});

const newsreader = Newsreader({
  variable: "--font-newsreader",
  subsets: ["latin"],
  style: ["normal", "italic"],
});

const DEFAULT_ADSENSE_CLIENT = "ca-pub-4863807509558157";
const adsClient = process.env.NEXT_PUBLIC_ADSENSE_CLIENT ?? DEFAULT_ADSENSE_CLIENT;
const adsEnabled =
  process.env.NODE_ENV === "production" &&
  process.env.NEXT_PUBLIC_ENABLE_ADS !== "false" &&
  Boolean(adsClient);
const gaMeasurementId = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID;
const analyticsEnabled =
  process.env.NODE_ENV === "production" && Boolean(gaMeasurementId);
const footerSlot = process.env.NEXT_PUBLIC_ADSENSE_SLOT_FOOTER;

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Dialectic Digest",
    template: "%s | Dialectic Digest",
  },
  description:
    "Read the argument, the counterargument, and the balanced synthesis for the day’s most contested headlines.",
  applicationName: "Dialectic Digest",
  alternates: {
    canonical: "/",
  },
  authors: [{ name: "Trey Harnden" }],
  creator: "Trey Harnden",
  publisher: "Dialectic Digest",
  keywords: [
    "news digest",
    "balanced news",
    "dialectic analysis",
    "argument and counterargument",
    "current events",
  ],
  openGraph: {
    title: "Dialectic Digest",
    description:
      "A current-events reading tool that makes competing interpretations legible without collapsing into false balance.",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Dialectic Digest",
    description:
      "Read the argument, the counterargument, and the balanced synthesis for today’s biggest stories.",
  },
};

const organizationJsonLd = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: "Dialectic Digest",
  url: siteUrl,
  email: "trey@elevationengine.co",
  founder: {
    "@type": "Person",
    name: "Trey Harnden",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${manrope.variable} ${newsreader.variable} h-full antialiased`}
    >
      <body className="min-h-full bg-background text-foreground">
        <div className="relative flex min-h-screen flex-col overflow-x-hidden">
          <div className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(circle_at_top_left,rgba(210,118,72,0.16),transparent_34%),radial-gradient(circle_at_bottom_right,rgba(28,80,84,0.18),transparent_28%)]" />
          <Header />
          <main className="flex-1">{children}</main>
          <footer className="border-t border-black/10 bg-white/55 py-8 backdrop-blur">
            <div className="page-shell space-y-6">
              {footerSlot || !adsEnabled ? (
                <AdSlot
                  slot={footerSlot}
                  label="Footer display"
                  className="min-h-[140px]"
                />
              ) : null}

              <div className="flex flex-col gap-4 text-sm text-foreground/70 md:flex-row md:items-end md:justify-between">
                <div className="max-w-xl">
                  <p className="font-serif text-xl text-foreground">
                    Dialectic Digest
                  </p>
                  <p>
                    Built as a lean current-events MVP for readers who want the
                    strongest case for, against, and beyond the dominant narrative.
                  </p>
                  <div className="mt-4 flex flex-wrap gap-3 text-sm font-medium text-foreground/72">
                    <Link
                      href="/archive"
                      className="underline decoration-black/20 underline-offset-4 transition-colors hover:text-foreground"
                    >
                      Library
                    </Link>
                    <Link
                      href="/standards"
                      className="underline decoration-black/20 underline-offset-4 transition-colors hover:text-foreground"
                    >
                      Standards
                    </Link>
                    <Link
                      href="/faq"
                      className="underline decoration-black/20 underline-offset-4 transition-colors hover:text-foreground"
                    >
                      FAQ
                    </Link>
                    <Link
                      href="/contact"
                      className="underline decoration-black/20 underline-offset-4 transition-colors hover:text-foreground"
                    >
                      Contact
                    </Link>
                  </div>
                </div>
                <div className="space-y-1 text-sm">
                  <p>
                    Contact:{" "}
                    <a
                      href="mailto:trey@elevationengine.co"
                      className="underline decoration-black/20 underline-offset-4 transition-colors hover:text-foreground"
                    >
                      trey@elevationengine.co
                    </a>
                  </p>
                  <p>
                    Linktree:{" "}
                    <a
                      href="https://www.treyharnden.com"
                      target="_blank"
                      rel="noreferrer"
                      className="underline decoration-black/20 underline-offset-4 transition-colors hover:text-foreground"
                    >
                      www.treyharnden.com
                    </a>
                  </p>
                  <p>Local archive only. No accounts. No cross-device sync.</p>
                </div>
              </div>
            </div>
          </footer>
        </div>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationJsonLd) }}
        />
        {adsClient ? (
          <script
            async
            src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${adsClient}`}
            crossOrigin="anonymous"
          />
        ) : null}
        {analyticsEnabled && gaMeasurementId ? (
          <GoogleAnalytics gaId={gaMeasurementId} />
        ) : null}
      </body>
    </html>
  );
}
