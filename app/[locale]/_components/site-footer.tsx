"use client";

import Link from "@/app/components/site-link";
import { LegalLinks } from "@/app/[locale]/_components/legal-links";
import { FooterPackageLinks } from "@/app/[locale]/_components/service-packages";
import { localePath } from "@/app/lib/i18n";
import { useLocale } from "@/app/lib/locale-context";
import { servicesPath } from "@/app/lib/services-paths";
import { usePublicCopy } from "@/app/lib/use-public-copy";

const footerLinkClass =
  "w-fit text-on-surface-variant underline decoration-transparent underline-offset-4 transition-colors hover:text-accent hover:decoration-accent focus-visible:text-accent focus-visible:decoration-accent focus-visible:outline-none";

const footerHeadingClass =
  "mb-space-md font-mono text-mono-code uppercase tracking-[0.16em] text-accent";

export function SiteFooter() {
  const locale = useLocale();
  const t = usePublicCopy();

  return (
    <footer className="border-t border-border bg-surface px-margin py-space-xl sm:px-margin-tablet lg:px-margin-desktop">
      <div className="mx-auto grid w-full min-w-0 max-w-[var(--layout-content-max)] gap-space-xl sm:grid-cols-2 lg:grid-cols-[1.35fr_1.45fr_0.65fr_0.85fr] lg:gap-space-lg">
        <div className="min-w-0">
          <p className="font-mono text-mono-code uppercase tracking-[0.16em] text-primary">
            {t("JMMC / entorno editorial brutalista")}
          </p>
          <p className="mt-space-sm max-w-sm text-body-sm text-on-surface-variant">
            {t("Interfaces operativas, datos mock y sistemas preparados para crecer.")}
          </p>
          <p className="mt-space-md font-mono text-mono-code uppercase tracking-[0.12em] text-on-surface-variant lg:whitespace-nowrap">
            {"{ STATUS: ALL SYSTEMS OPERATIONAL ✦ }"}
          </p>
        </div>

        <nav aria-label={locale === "es" ? "Servicios" : "Services"} className="min-w-0">
          <h2 className={footerHeadingClass}>{locale === "es" ? "Servicios" : "Services"}</h2>
          <div className="grid justify-items-start gap-space-sm font-mono text-mono-code uppercase tracking-[0.12em]">
            <Link className={footerLinkClass} href={servicesPath(locale)}>
              {locale === "es" ? "Servicios y paquetes desde 490 €" : "Services and packages from €490"}
            </Link>
            <FooterPackageLinks locale={locale} />
          </div>
        </nav>

        <div className="min-w-0">
          <h2 className={footerHeadingClass}>Legal</h2>
          <LegalLinks />
        </div>

        <nav aria-label={t("Enlaces de contacto")} className="min-w-0">
          <h2 className={footerHeadingClass}>{locale === "es" ? "Contacto" : "Contact"}</h2>
          <div className="grid justify-items-start gap-space-sm font-mono text-mono-code uppercase tracking-[0.12em]">
            <a className={footerLinkClass} href="mailto:hola@jmmcdevsign.com">
              hola@jmmcdevsign.com
            </a>
            <Link className={footerLinkClass} href={localePath("/blog", locale)}>
              Blog
            </Link>
            <a className={footerLinkClass} href="https://github.com/jmmcdevsign" rel="noreferrer" target="_blank">
              GitHub
            </a>
            <a
              className={footerLinkClass}
              href="https://www.linkedin.com/in/jmmcdevsign"
              rel="noreferrer"
              target="_blank"
            >
              LinkedIn
            </a>
          </div>
        </nav>
      </div>
    </footer>
  );
}
