import type { Locale } from "@/app/lib/i18n";

/** Localized slug for the services landing, mirroring the legal pages. */
export const servicesSlugs: Record<Locale, string> = {
  en: "services",
  es: "servicios",
};

export function servicesPath(locale: Locale): string {
  return `/${locale}/${servicesSlugs[locale]}`;
}

/** Translate the services slug when the language selector changes locale. */
export function translateServicesPath(pathname: string, locale: Locale): string | null {
  const match = pathname.match(/^\/(es|en)\/([^/?#]+)(.*)$/);
  if (!match) return null;
  const [, sourceLocale, slug, rest] = match;
  return slug === servicesSlugs[sourceLocale as Locale] ? `/${locale}/${servicesSlugs[locale]}${rest}` : null;
}
