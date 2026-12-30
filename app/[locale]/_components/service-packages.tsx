import Link from "@/app/components/site-link";
import { Card, CardContent, CardFooter, CardHeader, CardMeta, CardTitle } from "@/app/components/ui";
import type { Locale } from "@/app/lib/i18n";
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
    bookByEmail: "or book by email",
    deliverable: "Deliverable",
    duration: "Timeline",
    featured: "Start here",
    idealFor: "Ideal for",
    includes: "Includes",
    viewPackage: "View package",
  },
  es: {
    bookByEmail: "o reserva por correo",
    deliverable: "Entregable",
    duration: "Plazo",
    featured: "Empieza aquí",
    idealFor: "Ideal para",
    includes: "Incluye",
    viewPackage: "Ver paquete",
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
        <div className="grid gap-space-xs">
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
        <div className="grid gap-space-sm">
          <CardTitle className="text-headline-lg leading-tight">{copy.name}</CardTitle>
          <p className="font-mono text-mono-code uppercase tracking-[0.08em] text-accent-text">{copy.tagline}</p>
          <p className="text-body-md text-on-surface-variant">{copy.description}</p>
        </div>

        <p className="font-headline text-headline-xl leading-none text-primary">
          {formatPackagePrice(servicePackage, locale)}
        </p>

        <dl className="grid gap-space-sm border-t border-border pt-space-md font-mono text-mono-code">
          <div className="flex flex-wrap justify-between gap-space-sm">
            <dt className="uppercase tracking-[0.08em] text-on-surface-variant">{labels.duration}</dt>
            <dd className="text-on-surface">{copy.duration}</dd>
          </div>
          {detailed ? (
            <div className="grid gap-space-xs">
              <dt className="uppercase tracking-[0.08em] text-on-surface-variant">{labels.deliverable}</dt>
              <dd className="text-on-surface">{copy.deliverable}</dd>
            </div>
          ) : null}
        </dl>

        <div className="grid gap-space-sm">
          <p className="font-mono text-mono-code uppercase tracking-[0.08em] text-on-surface-variant">
            {labels.includes}
          </p>
          <ul className="grid gap-space-xs">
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
      <CardFooter className="mt-auto grid gap-space-sm">
        {detailed ? (
          <>
            <Link
              className="inline-flex min-h-12 w-full items-center justify-center gap-space-sm bg-primary px-space-lg text-center font-headline text-label-caps uppercase tracking-[0.08em] text-primary-foreground transition-colors hover:bg-accent"
              href={serviceBookingHref(locale, servicePackage)}
            >
              <span aria-hidden="true">✦</span>
              {copy.cta}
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
            {labels.viewPackage}
            <span aria-hidden="true">→</span>
          </Link>
        )}
      </CardFooter>
    </Card>
  );
}

/** The three fixed-scope packages, compact on the home landing, detailed on /servicios. */
export function ServicePackages({
  detailed = false,
  locale,
}: Readonly<{ detailed?: boolean; locale: Locale }>) {
  return (
    <div className="grid gap-space-lg lg:grid-cols-3">
      {servicePackages.map((servicePackage) => (
        <PackageCard detailed={detailed} key={servicePackage.id} locale={locale} servicePackage={servicePackage} />
      ))}
    </div>
  );
}

export const servicesLandingCopy = {
  en: {
    allPackages: "{ ALL PACKAGES AND PRICES → }",
    contactCta: "Book a call",
    eyebrow: "[ SERVICES // FIXED-SCOPE PACKAGES ]",
    finalBody:
      "Tell me what your product needs and I will reply within 48 working hours with fit, scope and a closed price before you commit to anything.",
    finalTitle: "Not sure which package fits?",
    heroBody:
      "Three fixed-scope packages with a known price and timeline, delivered by a senior frontend developer & UX engineer with more than 13 years shipping product. No open-ended hourly billing: scope and price are agreed in writing before kickoff.",
    heroTitle: "Services with a closed scope and a known price",
    note: "Prices in euros. The audit is a closed price; design system and AI automation are starting prices — the final scope and closed price are confirmed in writing before starting, and if your case needs more, you get the quote before committing.",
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
    contactCta: "Reservar una llamada",
    eyebrow: "[ SERVICIOS // PAQUETES DE ALCANCE CERRADO ]",
    finalBody:
      "Cuéntame qué necesita tu producto y te respondo en menos de 48 horas laborables con encaje, alcance y precio cerrado antes de que te comprometas a nada.",
    finalTitle: "¿No sabes qué paquete encaja?",
    heroBody:
      "Tres paquetes de alcance cerrado, con precio y plazo conocidos, entregados por un Senior Frontend Developer & UX Engineer con más de 13 años lanzando producto. Sin facturación por horas abierta: alcance y precio se acuerdan por escrito antes de empezar.",
    heroTitle: "Servicios con alcance cerrado y precio conocido",
    note: "Precios en euros. La auditoría es precio cerrado; el design system y la automatización con IA son precios desde — el alcance final y el precio cerrado se confirman por escrito antes de empezar, y si tu caso necesita más, recibes el presupuesto antes de comprometerte.",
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
        <div className="mx-auto grid w-full max-w-[var(--layout-content-max)] gap-space-xl">
          <header className="grid max-w-4xl gap-space-md">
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
        <div className="mx-auto grid w-full max-w-[var(--layout-content-max)] gap-space-xl">
          <header className="grid gap-space-sm">
            <p className="font-mono text-mono-code uppercase tracking-[0.16em] text-accent-text">{copy.processEyebrow}</p>
            <h2 className="font-headline text-headline-xl-mobile uppercase leading-none tracking-[-0.02em] text-primary lg:text-headline-xl">
              {copy.processTitle}
            </h2>
          </header>
          <ol className="grid gap-space-lg md:grid-cols-2 lg:grid-cols-4">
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
          <div className="grid gap-space-sm">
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

      <section className="bg-surface-container-lowest px-margin py-space-2xl sm:px-margin-tablet lg:px-margin-desktop">
        <div className="mx-auto grid w-full max-w-[var(--layout-content-max)] justify-items-center gap-space-md text-center">
          <h2 className="max-w-3xl font-headline text-headline-xl-mobile uppercase leading-none tracking-[-0.02em] text-primary lg:text-display-hero">
            {`{ ${copy.finalTitle} }`}
          </h2>
          <p className="max-w-2xl text-body-lg text-on-surface-variant">{copy.finalBody}</p>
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
