import type { Metadata } from "next";

import { JsonLdScript } from "@/app/components/json-ld";
import { googleVerificationMetadata } from "@/app/lib/google";
import { AUTHOR_NAME, SITE_NAME, SITE_ORIGIN, homeMetadata, siteJsonLd } from "@/app/lib/seo";
import "./globals.css";

/**
 * Fallback for routes without their own metadata. Public pages override this
 * with a unique, localized title/description and canonical (see
 * app/lib/seo.ts); no canonical lives here so private/noindex routes never
 * inherit the home canonical. The old "JMMC // Portfolio" + "demos mock"
 * copy must not reach search results.
 */
const fallback = homeMetadata("es");
export const metadata: Metadata = {
  applicationName: SITE_NAME,
  authors: fallback.authors,
  category: "technology",
  creator: AUTHOR_NAME,
  description: fallback.description,
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "16x16 32x32 48x48" },
      { url: "/icon.png", type: "image/png", sizes: "512x512" },
    ],
    apple: [{ url: "/apple-icon.png", type: "image/png", sizes: "180x180" }],
  },
  metadataBase: new URL(SITE_ORIGIN),
  openGraph: {
    description: fallback.description ?? undefined,
    locale: "es_ES",
    siteName: SITE_NAME,
    title: fallback.title ?? undefined,
    type: "website",
  },
  publisher: AUTHOR_NAME,
  robots: fallback.robots,
  title: fallback.title,
  verification: googleVerificationMetadata(),
  twitter: { card: "summary_large_image", description: fallback.description ?? undefined, title: fallback.title ?? undefined },
};

const themeScript = `(() => {
  try {
    const savedTheme = localStorage.getItem("jmmc-theme");
    const root = document.documentElement;
    const preference = savedTheme === "light" || savedTheme === "system" ? savedTheme : "dark";
    const theme = preference === "system" ? (window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light") : preference;
    root.dataset.themePreference = preference;
    root.classList.toggle("dark", theme === "dark");
    root.classList.toggle("light", theme === "light");
  } catch {
    // The dark class in the server markup remains the safe default.
  }
})()`;

/**
 * The root layout sits above app/[locale], so it cannot read the locale
 * param and the static markup ships lang="es". This inline script runs
 * before first paint (same pattern as themeScript) and corrects the
 * document language from the URL prefix; LocaleProvider keeps it in sync
 * on client-side locale switches.
 */
const localeScript = `(() => {
  try {
    const locale = window.location.pathname.split("/")[1];
    if (locale === "es" || locale === "en") document.documentElement.lang = locale;
  } catch {
    // lang="es" in the server markup remains the safe default.
  }
})()`;

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="es" className="dark h-full antialiased" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
        <script dangerouslySetInnerHTML={{ __html: localeScript }} />
      </head>
      <body className="min-h-full"><JsonLdScript data={siteJsonLd()} />{children}</body>
    </html>
  );
}
