import Link from "@/app/components/site-link";
import { CallBooking } from "@/app/[locale]/_components/call-booking";
import { Card, CardContent, CardFooter, CardHeader, CardMeta, CardTitle } from "@/app/components/ui";
import type { Locale } from "@/app/lib/i18n";
import { servicePackageDetails } from "@/app/lib/service-package-details";
import { servicesFaqs } from "@/app/lib/services-faq";
import { serviceDemoPath, servicesPath } from "@/app/lib/services-paths";
import {
  formatPackagePrice,
  serviceBookingHref,
  serviceBookingMailto,
  servicePackageHref,
  servicePackages,
  type ServicePackage,
} from "@/app/lib/service-packages";

const cardCopy = {
  en: {
    bookByEmail: "Bookings open — book by email",
    deliverable: "Deliverable",
    duration: "Timeline",
    featured: "Start here",
    idealFor: "Ideal for",
    includes: "Includes",
    viewDetail: (name: string) => `View full detail: ${name}`,
    viewPackage: (name: string, price: string) => `View the ${name} package (${price})`,
  },
  es: {
    bookByEmail: "Reservas abiertas — reserva por correo",
    deliverable: "Entregable",
    duration: "Plazo",
    featured: "Empieza aquí",
    idealFor: "Ideal para",
    includes: "Incluye",
    viewDetail: (name: string) => `Ver detalle completo: ${name}`,
    viewPackage: (name: string, price: string) => `Ver el paquete ${name} (${price})`,
  },
} as const;

function PackageCard({
  detailed,
  locale,
  servicePackage,
}: Readonly<{ detailed: boolean; locale: Locale; servicePackage: ServicePackage }>) {
  const copy = servicePackage.copy[locale];
  const labels = cardCopy[locale];
  const includes = detailed ? copy.includes : copy.includes.slice(0, 4);

  return (
    <Card
      className={`flex scroll-mt-24 flex-col ${servicePackage.featured ? "border-accent" : ""}`}
      id={detailed ? servicePackage.id : undefined}
    >
      <CardHeader className="border-b-0 pb-space-md">
        <div className="grid grid-cols-1 gap-space-xs">
          <CardMeta>{`PACKAGE / ${servicePackage.index}`}</CardMeta>
          <span className="font-mono text-mono-code uppercase tracking-[0.08em] text-accent">
            {`{ 0${Number(servicePackage.index)} }`}
          </span>
        </div>
        {servicePackage.featured ? (
          <span className="bg-accent px-space-sm py-space-xs font-mono text-mono-code uppercase tracking-[0.08em] text-primary-foreground">
            {labels.featured}
          </span>
        ) : (
          <span aria-hidden="true" className="font-headline text-headline-xl text-outline-variant">
            ✦
          </span>
        )}
      </CardHeader>
      <CardContent className="flex h-full flex-col gap-space-lg pt-0">
        <div className="grid grid-cols-1 gap-space-sm">
          <CardTitle className="text-headline-lg leading-tight">
            <Link className="transition-colors hover:text-accent" href={servicePackageHref(locale, servicePackage)}>
              {copy.name}
            </Link>
          </CardTitle>
          <p className="font-mono text-mono-code uppercase tracking-[0.08em] text-accent-text">{copy.tagline}</p>
          <p className="text-body-md text-on-surface-variant">{copy.description}</p>
        </div>

        <p className="font-headline text-headline-xl leading-none text-primary">
          {formatPackagePrice(servicePackage, locale)}
        </p>

        <dl className="grid grid-cols-1 gap-space-sm border-t border-border pt-space-md font-mono text-mono-code">
          <div className="flex flex-wrap justify-between gap-space-sm">
            <dt className="uppercase tracking-[0.08em] text-on-surface-variant">{labels.duration}</dt>
            <dd className="text-on-surface">{copy.duration}</dd>
          </div>
          {detailed ? (
            <div className="grid grid-cols-1 gap-space-xs">
              <dt className="uppercase tracking-[0.08em] text-on-surface-variant">{labels.deliverable}</dt>
              <dd className="text-on-surface">{copy.deliverable}</dd>
            </div>
          ) : null}
        </dl>

        <div className="grid grid-cols-1 gap-space-sm">
          <p className="font-mono text-mono-code uppercase tracking-[0.08em] text-on-surface-variant">
            {labels.includes}
          </p>
          <ul className="grid grid-cols-1 gap-space-xs">
            {includes.map((item) => (
              <li className="flex gap-space-sm text-body-sm text-on-surface-variant" key={item}>
                <span aria-hidden="true" className="text-accent">
                  ✦
                </span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        {detailed ? (
          <p className="text-body-sm text-on-surface-variant">
            <span className="font-mono text-mono-code uppercase tracking-[0.08em] text-accent-text">
              {labels.idealFor}:{" "}
            </span>
            {copy.idealFor}
          </p>
        ) : null}
      </CardContent>
      <CardFooter className="mt-auto grid grid-cols-1 gap-space-sm">
        {detailed ? (
          <>
            <Link
              className="inline-flex min-h-12 w-full items-center justify-center gap-space-sm bg-primary px-space-lg text-center font-headline text-label-caps uppercase tracking-[0.08em] text-primary-foreground transition-colors hover:bg-accent"
              href={serviceBookingHref(locale, servicePackage)}
            >
              <span aria-hidden="true">✦</span>
              {copy.cta}
            </Link>
            <Link
              className="inline-flex min-h-12 w-full items-center justify-center gap-space-sm border border-border-strong px-space-lg text-center font-headline text-label-caps uppercase tracking-[0.08em] text-primary transition-colors hover:border-accent hover:text-accent"
              href={servicePackageHref(locale, servicePackage)}
            >
              {labels.viewDetail(copy.name)}
              <span aria-hidden="true">→</span>
            </Link>
            <a
              className="text-center font-mono text-mono-code uppercase tracking-[0.08em] text-on-surface-variant transition-colors hover:text-accent"
              href={serviceBookingMailto(locale, servicePackage)}
            >
              {labels.bookByEmail}
            </a>
          </>
        ) : (
          <Link
            className="inline-flex min-h-12 w-full items-center justify-center gap-space-sm border border-border-strong px-space-lg text-center font-headline text-label-caps uppercase tracking-[0.08em] text-primary transition-colors hover:border-accent hover:text-accent"
            href={servicePackageHref(locale, servicePackage)}
          >
            {labels.viewPackage(copy.name, formatPackagePrice(servicePackage, locale))}
            <span aria-hidden="true">→</span>
          </Link>
        )}
      </CardFooter>
    </Card>
  );
}

/** The four fixed-scope packages, compact on the home landing, detailed on /servicios. */
export function ServicePackages({
  detailed = false,
  locale,
}: Readonly<{ detailed?: boolean; locale: Locale }>) {
  return (
    <div className="grid grid-cols-1 gap-space-lg md:grid-cols-2 xl:grid-cols-4">
      {servicePackages.map((servicePackage) => (
        <PackageCard detailed={detailed} key={servicePackage.id} locale={locale} servicePackage={servicePackage} />
      ))}
    </div>
  );
}

export const servicesLandingCopy = {
  en: {
    allPackages: "{ ALL PACKAGES AND PRICES → }",
    chooserEyebrow: "[ WHICH PACKAGE // BY YOUR CASE ]",
    chooserTitle: "Which package fits your case?",
    contactCta: "Book a call",
    faqEyebrow: "[ FAQ // BEFORE BOOKING ]",
    faqTitle: "Frequently asked questions about the packages",
    eyebrow: "[ SERVICES // FIXED-SCOPE PACKAGES ]",
    finalBody:
      "Tell me what your product needs and I will reply within 48 working hours with fit, scope and a closed price before you commit to anything.",
    finalTitle: "Not sure which package fits?",
    heroBody:
      "Four fixed-scope packages with a known price and timeline, delivered by a senior frontend developer & UX engineer with more than 13 years shipping product. No open-ended hourly billing: scope and price are agreed in writing before kickoff.",
    heroTitle: "Services with a closed scope and a known price",
    note: "Prices in euros. The audit is a closed price; design system, AI automation and the full-stack system are starting prices — the final scope and closed price are confirmed in writing before starting, and if your case needs more, you get the quote before committing.",
    process: [
      {
        detail: "You book from the package card or by email and tell me about your product, links included.",
        title: "Book",
      },
      {
        detail: "Short call to confirm fit, access and dates. If it is not a fit, I tell you straight away.",
        title: "Fit call",
      },
      {
        detail: "Written scope, closed price and delivery date before any work starts.",
        title: "Closed scope",
      },
      {
        detail: "Delivery with a walkthrough session and the agreed next steps, without lock-in.",
        title: "Delivery",
      },
    ],
    processEyebrow: "[ PROCESS // HOW IT WORKS ]",
    processTitle: "From booking to delivery",
    proofBody: "See the work behind the packages: selected projects, interactive demos and the technical blog.",
    proofLinks: [
      { href: "/en/#proyectos", label: "Case studies and projects" },
      { href: "/en/demos", label: "Interactive demos" },
      { href: "/en/blog", label: "Technical blog" },
    ],
  },
  es: {
    allPackages: "{ VER PAQUETES Y PRECIOS → }",
    chooserEyebrow: "[ QUÉ PAQUETE // SEGÚN TU CASO ]",
    chooserTitle: "¿Qué paquete encaja con tu caso?",
    contactCta: "Reservar una llamada",
    faqEyebrow: "[ FAQ // ANTES DE RESERVAR ]",
    faqTitle: "Preguntas frecuentes sobre los paquetes",
    eyebrow: "[ SERVICIOS // PAQUETES DE ALCANCE CERRADO ]",
    finalBody:
      "Cuéntame qué necesita tu producto y te respondo en menos de 48 horas laborables con encaje, alcance y precio cerrado antes de que te comprometas a nada.",
    finalTitle: "¿No sabes qué paquete encaja?",
    heroBody:
      "Cuatro paquetes de alcance cerrado, con precio y plazo conocidos, entregados por un Senior Frontend Developer & UX Engineer con más de 13 años lanzando producto. Sin facturación por horas abierta: alcance y precio se acuerdan por escrito antes de empezar.",
    heroTitle: "Servicios con alcance cerrado y precio conocido",
    note: "Precios en euros. La auditoría es precio cerrado; el design system, la automatización con IA y el sistema full stack son precios desde — el alcance final y el precio cerrado se confirman por escrito antes de empezar, y si tu caso necesita más, recibes el presupuesto antes de comprometerte.",
    process: [
      {
        detail: "Reservas desde la tarjeta del paquete o por correo y me cuentas tu producto, enlaces incluidos.",
        title: "Reserva",
      },
      {
        detail: "Llamada breve para confirmar encaje, accesos y fechas. Si no encaja, te lo digo directamente.",
        title: "Llamada de encaje",
      },
      {
        detail: "Alcance por escrito, precio cerrado y fecha de entrega antes de empezar a trabajar.",
        title: "Alcance cerrado",
      },
      {
        detail: "Entrega con sesión de revisión y siguientes pasos acordados, sin permanencia.",
        title: "Entrega",
      },
    ],
    processEyebrow: "[ PROCESO // CÓMO FUNCIONA ]",
    processTitle: "De la reserva a la entrega",
    proofBody: "Mira el trabajo detrás de los paquetes: proyectos seleccionados, demos interactivas y el blog técnico.",
    proofLinks: [
      { href: "/es/#proyectos", label: "Casos y proyectos" },
      { href: "/es/demos", label: "Demos interactivas" },
      { href: "/es/blog", label: "Blog técnico" },
    ],
  },
} as const;

/** Dedicated services landing rendered at /es/servicios and /en/services. */
export function ServicesLanding({ locale }: Readonly<{ locale: Locale }>) {
  const copy = servicesLandingCopy[locale];

  return (
    <main>
      <section className="border-b border-border bg-surface-container-lowest px-margin py-space-2xl sm:px-margin-tablet lg:px-margin-desktop">
        <div className="mx-auto grid grid-cols-1 w-full min-w-0 max-w-[var(--layout-content-max)] [&>*]:min-w-0 [&>*]:max-w-full gap-space-xl">
          <header className="grid grid-cols-1 max-w-4xl gap-space-md">
            <p className="font-mono text-mono-code uppercase tracking-[0.16em] text-accent-text">{copy.eyebrow}</p>
            <h1 className="font-headline text-headline-xl-mobile uppercase leading-none tracking-[-0.02em] text-primary lg:text-display-hero">
              {copy.heroTitle}
            </h1>
            <p className="text-body-lg text-on-surface-variant">{copy.heroBody}</p>
            <div className="flex flex-col gap-space-md sm:flex-row">
              <Link
                className="inline-flex min-h-12 items-center justify-center border border-primary bg-primary px-space-lg text-center font-headline text-label-caps uppercase tracking-[0.08em] text-primary-foreground transition-colors hover:bg-accent"
                href={`/${locale}#contacto`}
              >
                {copy.contactCta}
              </Link>
              <a
                className="inline-flex min-h-12 items-center justify-center border border-border-strong px-space-lg text-center font-headline text-label-caps uppercase tracking-[0.08em] text-primary transition-colors hover:border-accent hover:text-accent"
                href="mailto:hola@jmmcdevsign.com"
              >
                hola@jmmcdevsign.com
              </a>
            </div>
          </header>

          <ServicePackages detailed locale={locale} />
          <p className="max-w-3xl text-body-sm text-on-surface-variant">{copy.note}</p>
        </div>
      </section>

      <section className="border-b border-border bg-surface px-margin py-space-2xl sm:px-margin-tablet lg:px-margin-desktop">
        <div className="mx-auto grid grid-cols-1 w-full min-w-0 max-w-[var(--layout-content-max)] [&>*]:min-w-0 [&>*]:max-w-full gap-space-xl">
          <header className="grid grid-cols-1 gap-space-sm">
            <p className="font-mono text-mono-code uppercase tracking-[0.16em] text-accent-text">{copy.processEyebrow}</p>
            <h2 className="font-headline text-headline-xl-mobile uppercase leading-none tracking-[-0.02em] text-primary lg:text-headline-xl">
              {copy.processTitle}
            </h2>
          </header>
          <ol className="grid grid-cols-1 gap-space-lg md:grid-cols-2 lg:grid-cols-4">
            {copy.process.map((step, stepIndex) => (
              <li className="border border-border bg-surface-container p-space-lg" key={step.title}>
                <p className="font-mono text-mono-code uppercase tracking-[0.08em] text-accent">
                  {`{ 0${stepIndex + 1} }`}
                </p>
                <h3 className="mt-space-sm font-headline text-headline-md uppercase text-primary">{step.title}</h3>
                <p className="mt-space-sm text-body-sm text-on-surface-variant">{step.detail}</p>
              </li>
            ))}
          </ol>
          <div className="grid grid-cols-1 gap-space-sm">
            <p className="text-body-md text-on-surface-variant">{copy.proofBody}</p>
            <nav aria-label={copy.processTitle} className="flex flex-wrap gap-space-md font-mono text-mono-code uppercase tracking-[0.12em]">
              {copy.proofLinks.map((link) => (
                <Link className="text-on-surface-variant transition-colors hover:text-accent" href={link.href} key={link.href}>
                  {`[ ${link.label} ]`}
                </Link>
              ))}
            </nav>
          </div>
        </div>
      </section>

      <section className="border-b border-border bg-surface-container-lowest px-margin py-space-2xl sm:px-margin-tablet lg:px-margin-desktop">
        <div className="mx-auto grid grid-cols-1 w-full min-w-0 max-w-[var(--layout-content-max)] [&>*]:min-w-0 [&>*]:max-w-full gap-space-xl">
          <header className="grid grid-cols-1 gap-space-sm">
            <p className="font-mono text-mono-code uppercase tracking-[0.16em] text-accent-text">{copy.chooserEyebrow}</p>
            <h2 className="font-headline text-headline-xl-mobile uppercase leading-none tracking-[-0.02em] text-primary lg:text-headline-xl">
              {copy.chooserTitle}
            </h2>
          </header>
          <ul className="grid grid-cols-1 gap-space-lg md:grid-cols-2">
            {servicePackages.map((servicePackage) => (
              <li className="border border-border bg-surface-container p-space-lg" key={servicePackage.id}>
                <p className="text-body-md text-on-surface-variant">{servicePackage.copy[locale].idealFor}</p>
                <Link
                  className="mt-space-md inline-block font-headline text-label-caps uppercase tracking-[0.08em] text-primary underline underline-offset-4 transition-colors hover:text-accent"
                  href={servicePackageHref(locale, servicePackage)}
                >
                  {`${servicePackage.copy[locale].name} — ${formatPackagePrice(servicePackage, locale)} →`}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="border-b border-border bg-surface px-margin py-space-2xl sm:px-margin-tablet lg:px-margin-desktop">
        <div className="mx-auto grid grid-cols-1 w-full min-w-0 max-w-[var(--layout-content-max)] [&>*]:min-w-0 [&>*]:max-w-full gap-space-xl">
          <header className="grid grid-cols-1 gap-space-sm">
            <p className="font-mono text-mono-code uppercase tracking-[0.16em] text-accent-text">{copy.faqEyebrow}</p>
            <h2 className="font-headline text-headline-xl-mobile uppercase leading-none tracking-[-0.02em] text-primary lg:text-headline-xl">
              {copy.faqTitle}
            </h2>
          </header>
          <div className="grid grid-cols-1 max-w-4xl gap-space-md">
            {servicesFaqs[locale].map((faq) => (
              <details className="group border border-border bg-surface-container" key={faq.question}>
                <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-space-md p-space-lg font-headline text-headline-md uppercase text-primary [&::-webkit-details-marker]:hidden">
                  {faq.question}
                  <span aria-hidden="true" className="text-accent transition-transform group-open:rotate-45">
                    +
                  </span>
                </summary>
                <p className="px-space-lg pb-space-lg text-body-md text-on-surface-variant">{faq.answer}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-surface-container-lowest px-margin py-space-2xl sm:px-margin-tablet lg:px-margin-desktop">
        <div className="mx-auto grid grid-cols-1 w-full min-w-0 max-w-[var(--layout-content-max)] [&>*]:min-w-0 [&>*]:max-w-full justify-items-center gap-space-md text-center">
          <h2 className="max-w-3xl font-headline text-headline-xl-mobile uppercase leading-none tracking-[-0.02em] text-primary lg:text-display-hero">
            {`{ ${copy.finalTitle} }`}
          </h2>
          <p className="max-w-2xl text-body-lg text-on-surface-variant">{copy.finalBody}</p>
          <div className="w-full max-w-2xl">
            <CallBooking locale={locale} />
          </div>
          <div className="flex flex-col gap-space-md sm:flex-row">
            <Link
              className="inline-flex min-h-12 items-center justify-center border border-primary bg-primary px-space-lg text-center font-headline text-label-caps uppercase tracking-[0.08em] text-primary-foreground transition-colors hover:bg-accent"
              href={`/${locale}#contacto`}
            >
              {copy.contactCta}
            </Link>
            <a
              className="inline-flex min-h-12 items-center justify-center border border-border-strong px-space-lg text-center font-headline text-label-caps uppercase tracking-[0.08em] text-primary transition-colors hover:border-accent hover:text-accent"
              href="mailto:hola@jmmcdevsign.com"
            >
              hola@jmmcdevsign.com
            </a>
          </div>
        </div>
      </section>
    </main>
  );
}

const detailCopy = {
  en: {
    allPackages: "← All packages",
    demo: "View demo",
    bookByEmail: "Bookings open — book by email",
    deliverables: "Deliverables",
    deliverablesEyebrow: "[ DELIVERABLES // WHAT YOU GET ]",
    faq: "Frequently asked questions",
    faqEyebrow: "[ FAQ // BEFORE BOOKING ]",
    idealFor: "Ideal for",
    needsFromYou: "What I need from you",
    notIncluded: "Not included",
    otherPackages: "Other packages",
    process: "Process and timeline",
    processEyebrow: "[ PROCESS // STEP BY STEP ]",
    scope: "Scope: what is included",
    scopeEyebrow: "[ SCOPE // CLOSED BEFORE KICKOFF ]",
    timeline: "Timeline",
  },
  es: {
    allPackages: "← Todos los paquetes",
    demo: "Ver demo",
    bookByEmail: "Reservas abiertas — reserva por correo",
    deliverables: "Entregables",
    deliverablesEyebrow: "[ ENTREGABLES // QUÉ RECIBES ]",
    faq: "Preguntas frecuentes",
    faqEyebrow: "[ FAQ // ANTES DE RESERVAR ]",
    idealFor: "Ideal para",
    needsFromYou: "Qué necesito de ti",
    notIncluded: "No incluido",
    otherPackages: "Otros paquetes",
    process: "Proceso y plazos",
    processEyebrow: "[ PROCESO // PASO A PASO ]",
    scope: "Alcance: qué incluye",
    scopeEyebrow: "[ ALCANCE // CERRADO ANTES DE EMPEZAR ]",
    timeline: "Plazo",
  },
} as const;

function DetailList({ items }: Readonly<{ items: readonly string[] }>) {
  return (
    <ul className="grid grid-cols-1 gap-space-sm">
      {items.map((item) => (
        <li className="flex gap-space-sm text-body-md text-on-surface-variant" key={item}>
          <span aria-hidden="true" className="text-accent">
            ✦
          </span>
          <span>{item}</span>
        </li>
      ))}
    </ul>
  );
}

function DetailSection({
  children,
  eyebrow,
  title,
}: Readonly<{ children: React.ReactNode; eyebrow: string; title: string }>) {
  return (
    <section className="border-b border-border bg-surface px-margin py-space-2xl sm:px-margin-tablet lg:px-margin-desktop">
      <div className="mx-auto grid grid-cols-1 w-full min-w-0 max-w-[var(--layout-content-max)] [&>*]:min-w-0 [&>*]:max-w-full gap-space-xl">
        <header className="grid grid-cols-1 gap-space-sm">
          <p className="font-mono text-mono-code uppercase tracking-[0.16em] text-accent-text">{eyebrow}</p>
          <h2 className="font-headline text-headline-xl-mobile uppercase leading-none tracking-[-0.02em] text-primary lg:text-headline-xl">
            {title}
          </h2>
        </header>
        {children}
      </div>
    </section>
  );
}

/**
 * Full detail page for one package: scope, deliverables, process,
 * timeline and expandable FAQ, with the booking CTA preselecting it.
 */
export function ServicePackageDetail({
  locale,
  servicePackage,
}: Readonly<{ locale: Locale; servicePackage: ServicePackage }>) {
  const copy = servicePackage.copy[locale];
  const detail = servicePackageDetails[servicePackage.id][locale];
  const labels = detailCopy[locale];
  const others = servicePackages.filter((candidate) => candidate.id !== servicePackage.id);

  return (
    <main>
      <section className="border-b border-border bg-surface-container-lowest px-margin py-space-2xl sm:px-margin-tablet lg:px-margin-desktop">
        <div className="mx-auto grid grid-cols-1 w-full min-w-0 max-w-[var(--layout-content-max)] [&>*]:min-w-0 [&>*]:max-w-full gap-space-xl">
          <Link
            className="font-mono text-mono-code uppercase tracking-[0.12em] text-on-surface-variant transition-colors hover:text-accent"
            href={servicesPath(locale)}
          >
            {labels.allPackages}
          </Link>
          <header className="grid grid-cols-1 max-w-4xl gap-space-md">
            <p className="font-mono text-mono-code uppercase tracking-[0.16em] text-accent-text">
              {`[ PACKAGE / ${servicePackage.index} // ${copy.tagline} ]`}
            </p>
            <h1 className="font-headline text-headline-xl-mobile uppercase leading-none tracking-[-0.02em] text-primary lg:text-display-hero">
              {copy.name}
            </h1>
            <p className="text-body-lg text-on-surface-variant">{copy.description}</p>
            <p className="text-body-md text-on-surface-variant">
              <span className="font-mono text-mono-code uppercase tracking-[0.08em] text-accent-text">
                {labels.idealFor}:{" "}
              </span>
              {copy.idealFor}
            </p>
          </header>

          <div className="grid grid-cols-1 gap-space-lg border border-border bg-surface-container p-space-lg md:grid-cols-[1fr_auto] md:items-center">
            <dl className="grid grid-cols-1 gap-space-md font-mono text-mono-code sm:grid-cols-3">
              <div className="grid grid-cols-1 gap-space-xs">
                <dt className="uppercase tracking-[0.08em] text-on-surface-variant">
                  {locale === "es" ? "Precio" : "Price"}
                </dt>
                <dd className="font-headline text-headline-lg leading-none text-primary">
                  {formatPackagePrice(servicePackage, locale)}
                </dd>
              </div>
              <div className="grid grid-cols-1 gap-space-xs">
                <dt className="uppercase tracking-[0.08em] text-on-surface-variant">{labels.timeline}</dt>
                <dd className="text-on-surface">{copy.duration}</dd>
              </div>
              <div className="grid grid-cols-1 gap-space-xs">
                <dt className="uppercase tracking-[0.08em] text-on-surface-variant">{labels.deliverables}</dt>
                <dd className="text-on-surface">{copy.deliverable}</dd>
              </div>
            </dl>
            <div className="grid grid-cols-1 gap-space-sm">
              <Link
                className="inline-flex min-h-12 items-center justify-center gap-space-sm bg-primary px-space-lg text-center font-headline text-label-caps uppercase tracking-[0.08em] text-primary-foreground transition-colors hover:bg-accent"
                href={serviceBookingHref(locale, servicePackage)}
              >
                <span aria-hidden="true">✦</span>
                {copy.cta}
              </Link>
              {/* A client transition between detail and demo retains the previous title and canonical. */}
              <a
                className="inline-flex min-h-12 items-center justify-center gap-space-sm border border-accent-text px-space-lg font-headline text-label-caps uppercase tracking-[0.08em] text-accent-text transition-colors hover:bg-primary hover:text-primary-foreground"
                href={serviceDemoPath(locale, servicePackage.id)}
              >
                <svg aria-hidden="true" width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
                  <path d="M3 1.5 14 8 3 14.5Z" />
                </svg>
                {labels.demo}
              </a>
              <a
                className="text-center font-mono text-mono-code uppercase tracking-[0.08em] text-on-surface-variant transition-colors hover:text-accent"
                href={serviceBookingMailto(locale, servicePackage)}
              >
                {labels.bookByEmail}
              </a>
            </div>
          </div>
        </div>
      </section>

      <DetailSection eyebrow={labels.scopeEyebrow} title={labels.scope}>
        <div className="grid grid-cols-1 gap-space-xl lg:grid-cols-2">
          <DetailList items={detail.scope} />
          <div className="grid grid-cols-1 content-start gap-space-lg">
            <div className="grid grid-cols-1 gap-space-sm">
              <h3 className="font-headline text-headline-md uppercase text-primary">{labels.notIncluded}</h3>
              <DetailList items={detail.notIncluded} />
            </div>
            <div className="grid grid-cols-1 gap-space-sm">
              <h3 className="font-headline text-headline-md uppercase text-primary">{labels.needsFromYou}</h3>
              <DetailList items={detail.needsFromYou} />
            </div>
          </div>
        </div>
      </DetailSection>

      <DetailSection eyebrow={labels.deliverablesEyebrow} title={labels.deliverables}>
        <DetailList items={detail.deliverables} />
      </DetailSection>

      <DetailSection eyebrow={labels.processEyebrow} title={labels.process}>
        <p className="max-w-3xl text-body-lg text-on-surface-variant">
          <span className="font-mono text-mono-code uppercase tracking-[0.08em] text-accent-text">
            {labels.timeline}:{" "}
          </span>
          {detail.timeline}
        </p>
        <ol className="grid grid-cols-1 gap-space-lg md:grid-cols-2 xl:grid-cols-3">
          {detail.process.map((step, stepIndex) => (
            <li className="border border-border bg-surface-container p-space-lg" key={step.title}>
              <p className="font-mono text-mono-code uppercase tracking-[0.08em] text-accent">
                {`{ 0${stepIndex + 1} }`}
              </p>
              <h3 className="mt-space-sm font-headline text-headline-md uppercase text-primary">{step.title}</h3>
              <p className="mt-space-sm text-body-sm text-on-surface-variant">{step.detail}</p>
            </li>
          ))}
        </ol>
      </DetailSection>

      <DetailSection eyebrow={labels.faqEyebrow} title={labels.faq}>
        <div className="grid grid-cols-1 max-w-4xl gap-space-md">
          {detail.faqs.map((faq) => (
            <details className="group border border-border bg-surface-container" key={faq.question}>
              <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-space-md p-space-lg font-headline text-headline-md uppercase text-primary [&::-webkit-details-marker]:hidden">
                {faq.question}
                <span aria-hidden="true" className="text-accent transition-transform group-open:rotate-45">
                  +
                </span>
              </summary>
              <p className="px-space-lg pb-space-lg text-body-md text-on-surface-variant">{faq.answer}</p>
            </details>
          ))}
        </div>
      </DetailSection>

      <section className="bg-surface-container-lowest px-margin py-space-2xl sm:px-margin-tablet lg:px-margin-desktop">
        <div className="mx-auto grid grid-cols-1 w-full min-w-0 max-w-[var(--layout-content-max)] [&>*]:min-w-0 [&>*]:max-w-full gap-space-xl">
          <h2 className="font-headline text-headline-xl-mobile uppercase leading-none tracking-[-0.02em] text-primary lg:text-headline-xl">
            {labels.otherPackages}
          </h2>
          <nav aria-label={labels.otherPackages} className="grid grid-cols-1 gap-space-lg md:grid-cols-3">
            {others.map((other) => (
              <Link
                className="grid grid-cols-1 gap-space-sm border border-border bg-surface-container p-space-lg transition-colors hover:border-accent"
                href={servicePackageHref(locale, other)}
                key={other.id}
              >
                <span className="font-mono text-mono-code uppercase tracking-[0.08em] text-accent">
                  {`{ PACKAGE / ${other.index} }`}
                </span>
                <span className="font-headline text-headline-md uppercase text-primary">
                  {other.copy[locale].name}
                </span>
                <span className="text-body-sm text-on-surface-variant">{other.copy[locale].tagline}</span>
                <span className="font-headline text-headline-md text-primary">
                  {formatPackagePrice(other, locale)}
                </span>
              </Link>
            ))}
          </nav>
          <div className="grid grid-cols-1 justify-items-center gap-space-md text-center">
            <Link
              className="inline-flex min-h-12 items-center justify-center gap-space-sm bg-primary px-space-lg text-center font-headline text-label-caps uppercase tracking-[0.08em] text-primary-foreground transition-colors hover:bg-accent"
              href={serviceBookingHref(locale, servicePackage)}
            >
              <span aria-hidden="true">✦</span>
              {copy.cta}
            </Link>
            <p className="max-w-2xl text-body-sm text-on-surface-variant">{servicesLandingCopy[locale].note}</p>
          </div>
        </div>
      </section>
    </main>
  );
}

const servicesCtaCopy = {
  en: {
    body: "Fixed-scope frontend & UX packages with a known price: audit, design system, AI automation and full-stack system, with scope and price agreed in writing before kickoff.",
    eyebrow: "[ SERVICES // FIXED-SCOPE PACKAGES ]",
    title: "Need this in your product?",
  },
  es: {
    body: "Paquetes frontend y UX de alcance cerrado y precio conocido: auditoría, design system, IA y automatización y sistema full stack, con alcance y precio acordados por escrito antes de empezar.",
    eyebrow: "[ SERVICIOS // PAQUETES DE ALCANCE CERRADO ]",
    title: "¿Necesitas esto en tu producto?",
  },
} as const;

/**
 * Internal-link block from editorial pages (blog index and posts) to the
 * services landing and each package detail, with descriptive anchors
 * carrying name and price.
 */
export function ServicesCtaBanner({ locale }: Readonly<{ locale: Locale }>) {
  const copy = servicesCtaCopy[locale];
  return (
    <aside className="grid grid-cols-1 gap-space-md border border-border bg-surface-container p-space-lg">
      <p className="font-mono text-mono-code uppercase tracking-[0.16em] text-accent-text">{copy.eyebrow}</p>
      <h2 className="font-headline text-headline-lg uppercase leading-tight text-primary">{copy.title}</h2>
      <p className="max-w-3xl text-body-md text-on-surface-variant">{copy.body}</p>
      <nav
        aria-label={copy.title}
        className="flex flex-wrap gap-x-space-lg gap-y-space-sm font-mono text-mono-code uppercase tracking-[0.08em]"
      >
        <Link className="text-primary underline underline-offset-4 transition-colors hover:text-accent" href={servicesPath(locale)}>
          {locale === "es" ? "Servicios y paquetes desde 490 €" : "Services and packages from €490"}
        </Link>
        {servicePackages.map((servicePackage) => (
          <Link
            className="text-on-surface-variant underline underline-offset-4 transition-colors hover:text-accent"
            href={servicePackageHref(locale, servicePackage)}
            key={servicePackage.id}
          >
            {`${servicePackage.copy[locale].name} (${formatPackagePrice(servicePackage, locale)})`}
          </Link>
        ))}
      </nav>
    </aside>
  );
}

/** Footer nav to each package detail, descriptive anchor with price. */
export function FooterPackageLinks({ locale }: Readonly<{ locale: Locale }>) {
  return (
    <nav
      aria-label={locale === "es" ? "Paquetes de servicios" : "Service packages"}
      className="grid justify-items-start gap-2.5"
    >
      {servicePackages.map((servicePackage) => (
        <Link
          className="w-fit rounded text-sm text-on-surface-variant transition-colors duration-200 hover:text-accent focus-visible:text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          href={servicePackageHref(locale, servicePackage)}
          key={servicePackage.id}
        >
          {`${servicePackage.copy[locale].name} (${formatPackagePrice(servicePackage, locale)})`}
        </Link>
      ))}
    </nav>
  );
}
