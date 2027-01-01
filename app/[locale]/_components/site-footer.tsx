"use client";

import Link from "@/app/components/site-link";
import { LegalLinks } from "@/app/[locale]/_components/legal-links";
import { FooterPackageLinks } from "@/app/[locale]/_components/service-packages";
import { localePath } from "@/app/lib/i18n";
import { useLocale } from "@/app/lib/locale-context";
import { servicesPath } from "@/app/lib/services-paths";

const footerLinkClass =
  "w-fit text-sm text-on-surface-variant transition-colors duration-200 hover:text-accent focus-visible:text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded";

const footerHeadingClass =
  "mb-3 text-sm font-semibold uppercase tracking-[0.18em] text-primary/60";

const socialLinks = [
  { href: "https://github.com/jmmcdevsign", label: "GitHub" },
  { href: "https://www.linkedin.com/in/jmmcdevsign", label: "LinkedIn" },
  { href: "https://www.youtube.com/@jmmcdevsign", label: "YouTube" },
] as const;

export function SiteFooter() {
  const locale = useLocale();
  const es = locale === "es";

  return (
    <footer
      aria-label={es ? "Pie de página de JMMC" : "JMMC footer"}
      className="border-t border-border/60 bg-surface/80 px-margin py-14 backdrop-blur-sm sm:px-margin-tablet lg:px-margin-desktop"
    >
      <div className="mx-auto w-full min-w-0 max-w-[var(--layout-content-max)]">
        <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-[1.4fr_1.35fr_0.85fr_0.95fr_0.8fr] lg:gap-10">
          <div className="flex min-w-0 flex-col gap-4">
            <Link
              aria-label={es ? "Inicio JMMC" : "JMMC home"}
              className="flex w-fit items-center gap-2 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
              href={localePath("/es/", locale)}
            >
              <span aria-hidden className="h-2 w-2 rounded-full bg-accent shadow-[0_0_8px_var(--color-accent)]" />
              <span className="text-lg font-bold tracking-tight text-primary">JMMC</span>
            </Link>
            <p className="max-w-[260px] text-sm leading-relaxed text-on-surface-variant">
              {es
                ? "Frontend senior y UX engineering: interfaces rápidas, sistemas de diseño e IA aplicada a producto."
                : "Senior frontend and UX engineering: fast interfaces, design systems and AI applied to product."}
            </p>
            <div className="flex flex-wrap gap-x-4 gap-y-2">
              {socialLinks.map(({ href, label }) => (
                <a className={footerLinkClass} href={href} key={href} rel="noreferrer" target="_blank">
                  {label} <span aria-hidden>↗</span>
                </a>
              ))}
            </div>
          </div>

          <nav aria-label={es ? "Servicios" : "Services"} className="min-w-0">
            <h2 className={footerHeadingClass}>{es ? "Servicios" : "Services"}</h2>
            <div className="grid justify-items-start gap-2.5">
              <Link className={footerLinkClass} href={servicesPath(locale)}>
                {es ? "Servicios y paquetes desde 490 €" : "Services and packages from €490"}
              </Link>
              <FooterPackageLinks locale={locale} />
            </div>
          </nav>

          <nav aria-label={es ? "Contenido" : "Content"} className="min-w-0">
            <h2 className={footerHeadingClass}>{es ? "Contenido" : "Content"}</h2>
            <div className="grid justify-items-start gap-2.5">
              <Link className={footerLinkClass} href={localePath("/blog", locale)}>
                Blog
              </Link>
              <Link className={footerLinkClass} href={localePath("/es/demos", locale)}>
                {es ? "Demos interactivas" : "Interactive demos"}
              </Link>
              <a className={footerLinkClass} href="https://www.youtube.com/@jmmcdevsign" rel="noreferrer" target="_blank">
                YouTube
              </a>
            </div>
          </nav>

          <nav aria-label={es ? "Contacto" : "Contact"} className="min-w-0">
            <h2 className={footerHeadingClass}>{es ? "Contacto" : "Contact"}</h2>
            <div className="grid justify-items-start gap-2.5">
              <a className={footerLinkClass} href="mailto:hola@jmmcdevsign.com">
                hola@jmmcdevsign.com
              </a>
              <a className={footerLinkClass} href="https://github.com/jmmcdevsign" rel="noreferrer" target="_blank">
                GitHub
              </a>
              <a className={footerLinkClass} href="https://www.linkedin.com/in/jmmcdevsign" rel="noreferrer" target="_blank">
                LinkedIn
              </a>
            </div>
          </nav>

          <div className="min-w-0">
            <h2 className={footerHeadingClass}>Legal</h2>
            <LegalLinks />
          </div>
        </div>

        <div aria-hidden className="mt-12 h-px w-full bg-gradient-to-r from-transparent via-accent/40 to-transparent" />

        <div className="flex flex-col items-center justify-between gap-3 pt-6 sm:flex-row">
          <p className="text-sm text-on-surface-variant">
            © {new Date().getFullYear()} JMMC. {es ? "Todos los derechos reservados." : "All rights reserved."}
          </p>
          <p className="font-mono text-mono-code uppercase tracking-[0.12em] text-on-surface-variant">
            {"{ STATUS: ALL SYSTEMS OPERATIONAL ✦ }"}
          </p>
        </div>
      </div>
    </footer>
  );
}
