/**
 * Optional Google integrations, configured only through environment variables.
 * Nothing is hard-coded: without the variable, no verification meta is
 * rendered and no Google script is ever requested.
 *
 * - NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION: Search Console HTML-tag token.
 *   A domain property (DNS) covers .com/.es/www without this meta; the meta
 *   is the fallback for a URL-prefix property.
 * - NEXT_PUBLIC_GA_MEASUREMENT_ID: GA4 measurement id (G-XXXXXXXXXX). The
 *   script itself loads only after analytics cookie consent (see
 *   google-analytics.tsx), so setting the id alone sends nothing to Google.
 */

const GA_MEASUREMENT_ID_PATTERN = /^G-[A-Z0-9]{4,}$/i;
const SITE_VERIFICATION_PATTERN = /^[A-Za-z0-9_-]{10,}$/;

export function googleSiteVerification(): string | undefined {
  const token = process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION?.trim();
  return token && SITE_VERIFICATION_PATTERN.test(token) ? token : undefined;
}

/** Next metadata `verification` value, or undefined when not configured. */
export function googleVerificationMetadata(): { google: string } | undefined {
  const token = googleSiteVerification();
  return token ? { google: token } : undefined;
}

export function gaMeasurementId(): string | undefined {
  const id = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID?.trim().toUpperCase();
  return id && GA_MEASUREMENT_ID_PATTERN.test(id) ? id : undefined;
}
