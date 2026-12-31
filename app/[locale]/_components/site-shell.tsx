"use client";

import { useLocale } from "@/app/lib/locale-context";
import { localePath } from "@/app/lib/i18n";

import { usePublicCopy } from "@/app/lib/use-public-copy";

import Link from "@/app/components/site-link";
import { useSelectedLayoutSegment } from "next/navigation";
import { Suspense } from "react";

import { LandingShell } from "@/app/[locale]/_components/landing-shell";
import { LanguageSelector } from "@/app/[locale]/_components/language-selector";
import { MobileMenu } from "@/app/[locale]/_components/mobile-menu";
import { PrimaryNav } from "@/app/[locale]/_components/primary-nav";
import { ThemeSelector } from "@/app/[locale]/_components/theme-selector";
import { SiteFooter } from "@/app/[locale]/_components/site-footer";

type SiteShellProps = Readonly<{
  accountMenu?: React.ReactNode;
  adminLink?: React.ReactNode;
  mobileAdminItem?: React.ReactNode;
  children: React.ReactNode;
}>;

export function SiteShell({ accountMenu, adminLink, mobileAdminItem, children }: SiteShellProps) {
  return (
    <Suspense fallback={<SiteShellFallback>{children}</SiteShellFallback>}>
      <PathAwareSiteShell accountMenu={accountMenu} adminLink={adminLink} mobileAdminItem={mobileAdminItem}>{children}</PathAwareSiteShell>
    </Suspense>
  );
}

function SiteShellFallback({ children }: SiteShellProps) {
  return (
    <div className="min-h-[100svh] bg-background text-foreground">
      <div className="pt-16" id="main-content">{children}</div>
    </div>
  );
}

function PathAwareSiteShell({ accountMenu, adminLink, mobileAdminItem, children }: SiteShellProps) {
  const segment = useSelectedLayoutSegment();

  if (segment === null) {
    return <LandingShell accountMenu={accountMenu}>{children}</LandingShell>;
  }

  return <StandardSiteShell accountMenu={accountMenu} adminLink={adminLink} mobileAdminItem={mobileAdminItem}>{children}</StandardSiteShell>;
}

function StandardSiteShell({ accountMenu, adminLink, mobileAdminItem, children }: SiteShellProps) {
  const locale = useLocale();
  const t = usePublicCopy();
  return (
    <div className="min-h-[100svh] bg-background text-foreground">
      <a
        className="sr-only focus:not-sr-only focus:fixed focus:start-margin focus:top-margin focus:z-50 focus:border focus:border-accent focus:bg-background focus:px-space-md focus:py-space-sm focus:text-primary"
        href="#main-content"
      >
        {t("Saltar al contenido")}</a>

      <header className="fixed inset-x-0 top-0 z-40 border-b border-border bg-background px-margin sm:px-margin-tablet lg:px-margin-desktop">{/* taste-skill-ignore: fixed shell rule from DESIGN.md */}
        <div className="mx-auto flex min-h-16 w-full min-w-0 max-w-[var(--layout-content-max)] items-center justify-between gap-space-xs sm:gap-space-sm">
          <Link
            aria-label={t("Arquitectura JMMC, volver al portfolio")}
            className="flex min-h-10 items-center gap-space-sm text-primary"
            href={localePath("/es/", locale)}
          >
            <span aria-hidden="true" className="font-mono text-mono-bracket text-accent">{/* taste-skill-ignore: technical brand token from DESIGN.md */}
              {"{JM}"}
            </span>
            <span className="hidden border-s border-border ps-space-sm font-headline text-label-caps uppercase tracking-[0.08em] sm:inline">
              {t("Arquitectura")}</span>
          </Link>

          <PrimaryNav adminLink={adminLink} />

          <div className="flex shrink-0 items-center gap-space-xs sm:gap-space-sm">
            <ThemeSelector />
            <LanguageSelector />
            {accountMenu}
            <MobileMenu adminItem={mobileAdminItem} />
          </div>
        </div>
      </header>

      <div className="pt-16" id="main-content">
        {children}
      </div>

      <SiteFooter />
    </div>
  );
}
