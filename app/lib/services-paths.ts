import type { Locale } from "@/app/lib/i18n";

/** Localized slug for the services landing, mirroring the legal pages. */
export const servicesSlugs: Record<Locale, string> = {
  en: "services",
  es: "servicios",
};

export function servicesPath(locale: Locale): string {
  return `/${locale}/${servicesSlugs[locale]}`;
}

/**
 * Localized detail-page slug per package id. Kept here (not in
 * service-packages) so the language selector can translate detail URLs
 * without a circular import.
 */
export const servicePackageSlugs: Record<string, Record<Locale, string>> = {
  auditoria: { en: "frontend-ux-audit", es: "auditoria-frontend-ux" },
  "design-system": { en: "design-system", es: "design-system" },
  "full-stack": { en: "full-stack-system", es: "sistema-full-stack" },
  "ia-automatizacion": { en: "ai-automation", es: "ia-automatizacion" },
};

export function servicePackagePath(locale: Locale, packageId: string): string {
  const slug = servicePackageSlugs[packageId]?.[locale] ?? packageId;
  return `${servicesPath(locale)}/${slug}`;
}

export function serviceDemoPath(locale: Locale, packageId: string): string {
  return `${servicePackagePath(locale, packageId)}/demo`;
}

export function servicePackageIdFromSlug(locale: Locale, slug: string): string | undefined {
  return Object.entries(servicePackageSlugs).find(([, slugs]) => slugs[locale] === slug)?.[0];
}

/** Translate the services slug when the language selector changes locale. */
export function translateServicesPath(pathname: string, locale: Locale): string | null {
  const match = pathname.match(/^\/(es|en)\/([^/?#]+)(?:\/([^/?#]+))?(.*)$/);
  if (!match) return null;
  const [, sourceLocale, slug, detailSlug, rest] = match;
  if (slug !== servicesSlugs[sourceLocale as Locale]) return null;
  if (!detailSlug) return `/${locale}/${servicesSlugs[locale]}${rest}`;
  const packageId = servicePackageIdFromSlug(sourceLocale as Locale, detailSlug);
  return packageId ? `${servicePackagePath(locale, packageId)}${rest}` : null;
}
