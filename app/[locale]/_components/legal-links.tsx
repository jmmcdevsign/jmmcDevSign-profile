"use client";

import Link from "next/link";
import { CookieSettingsButton } from "@/app/[locale]/_components/cookie-consent";
import { legalPath, type LegalPageKey } from "@/app/lib/legal-paths";
import { useLocale } from "@/app/lib/locale-context";

const labels: Record<"es" | "en", Record<LegalPageKey, string>> = {
  es: { legalNotice: "Aviso legal", privacy: "Privacidad", cookies: "Cookies" },
  en: { legalNotice: "Legal notice", privacy: "Privacy", cookies: "Cookies" },
};

export function LegalLinks({ className = "" }: { className?: string }) {
  const locale = useLocale();
  const linkClass =
    "w-fit rounded text-sm text-on-surface-variant transition-colors duration-200 hover:text-accent focus-visible:text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent";
  return (
    <nav aria-label={locale === "es" ? "Enlaces legales" : "Legal links"} className={`grid justify-items-start gap-2.5 ${className}`}>
      {(Object.keys(labels[locale]) as LegalPageKey[]).map((key) => (
        <Link className={linkClass} href={legalPath(locale, key)} key={key}>
          {labels[locale][key]}
        </Link>
      ))}
      <CookieSettingsButton className={`${linkClass} cursor-pointer`} />
    </nav>
  );
}

export function PrivacyLink({ className = "" }: { className?: string }) {
  const locale = useLocale();
  return (
    <Link className={`underline decoration-accent underline-offset-4 hover:text-accent ${className}`} href={legalPath(locale, "privacy")}>
      {labels[locale].privacy}
    </Link>
  );
}
