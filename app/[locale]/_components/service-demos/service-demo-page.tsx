import Link from "@/app/components/site-link";
import type { Locale } from "@/app/lib/i18n";
import { serviceDemoIntro } from "@/app/lib/service-demo-intro";
import { serviceBookingHref, servicePackageHref, type ServicePackage } from "@/app/lib/service-packages";
import { DemoStudio } from "./demo-studio";

export function ServiceDemoPage({ locale, servicePackage }: { locale: Locale; servicePackage: ServicePackage }) {
  const { id, index, copy } = servicePackage;
  const es = locale === "es";

  return (
    <main className="px-margin py-space-xl sm:px-margin-tablet lg:px-margin-desktop">
      <div className="mx-auto max-w-[var(--layout-content-max)]">
        <header className="mb-space-lg grid gap-space-md">
          <div className="flex flex-wrap justify-between gap-space-sm font-mono text-mono-code uppercase tracking-[0.08em]">
            {/* Reload the document in both directions so the title and canonical follow the URL. */}
            <a className="hover:text-accent-text" href={servicePackageHref(locale, servicePackage)}>
              <span aria-hidden="true">← </span>{es ? "Volver al servicio" : "Back to service"}
            </a>
            <span className="text-accent-text">{`[ ${es ? "Demo interactiva" : "Interactive demo"} // ${index} ]`}</span>
          </div>
          <h1 className="font-headline text-headline-xl-mobile uppercase leading-none tracking-[-0.02em] text-primary lg:text-headline-xl">
            {copy[locale].name}
          </h1>
          <p className="text-body-lg text-on-surface-variant">{serviceDemoIntro[id][locale]}</p>
        </header>
        <DemoStudio locale={locale} packageId={id} />
        <footer className="mt-space-lg flex flex-wrap items-center justify-between gap-space-md">
          <p className="font-headline text-headline-md uppercase">{es ? "¿Lo quieres para tu negocio?" : "Want this for your business?"}</p>
          <Link className="inline-flex min-h-12 cursor-pointer items-center justify-center gap-space-sm border-2 border-accent bg-primary px-space-lg text-center font-headline text-label-caps uppercase tracking-[0.08em] text-primary-foreground transition-colors hover:bg-accent hover:text-primary-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent" href={serviceBookingHref(locale, servicePackage)}>
            {copy[locale].cta}<span aria-hidden="true">↗</span>
          </Link>
        </footer>
      </div>
    </main>
  );
}
