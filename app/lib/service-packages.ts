import type { Locale } from "@/app/lib/i18n";
import { servicePackageIdFromSlug, servicePackagePath } from "@/app/lib/services-paths";

/**
 * Fixed-scope service packages sold from the landing and /servicios.
 * Prices are the approved mockup figures: the audit is a closed price,
 * the rest are starting prices confirmed in writing before kickoff.
 * Full scope, deliverables, process and FAQ per package live in
 * service-package-details.ts and render on each detail page.
 */

export type ServicePackageId = "auditoria" | "design-system" | "ia-automatizacion" | "full-stack";

export type ServicePackageCopy = {
  cta: string;
  deliverable: string;
  description: string;
  duration: string;
  idealFor: string;
  includes: readonly string[];
  name: string;
  tagline: string;
};

export type ServicePackage = {
  copy: Record<Locale, ServicePackageCopy>;
  featured?: boolean;
  id: ServicePackageId;
  index: string;
  /** Value preselected in the contact form scope select. */
  scopeValue: string;
  priceEur: number;
  priceKind: "fixed" | "from";
};

export const servicePackages: readonly ServicePackage[] = [
  {
    copy: {
      en: {
        cta: "Book the audit",
        deliverable: "Prioritised report + 60-minute walkthrough session",
        description:
          "A senior review of your frontend and user experience: what slows the product down, what hurts conversion and what to fix first, with evidence instead of opinions.",
        duration: "5 working days",
        idealFor: "Teams with a live product that feels slow, inconsistent or hard to evolve.",
        includes: [
          "Code and frontend architecture review (Angular, React or Next.js)",
          "Performance and Core Web Vitals analysis on real routes",
          "Accessibility check against WCAG criteria",
          "UX and visual consistency review of key flows",
          "Prioritised action plan: quick wins and 30/60/90-day roadmap",
        ],
        name: "Frontend & UX audit",
        tagline: "Know exactly what to fix first",
      },
      es: {
        cta: "Reservar la auditoría",
        deliverable: "Informe priorizado + sesión de revisión de 60 minutos",
        description:
          "Revisión senior de tu frontend y tu experiencia de usuario: qué frena el producto, qué daña la conversión y qué arreglar primero, con evidencia y no con opiniones.",
        duration: "5 días laborables",
        idealFor: "Equipos con un producto en producción que se siente lento, inconsistente o difícil de evolucionar.",
        includes: [
          "Revisión de código y arquitectura frontend (Angular, React o Next.js)",
          "Análisis de rendimiento y Core Web Vitals en rutas reales",
          "Comprobación de accesibilidad con criterios WCAG",
          "Revisión UX y de consistencia visual de los flujos clave",
          "Plan de acción priorizado: victorias rápidas y hoja de ruta 30/60/90 días",
        ],
        name: "Auditoría frontend y UX",
        tagline: "Saber exactamente qué arreglar primero",
      },
    },
    featured: true,
    id: "auditoria",
    index: "01",
    priceEur: 490,
    priceKind: "fixed",
    scopeValue: "package-audit",
  },
  {
    copy: {
      en: {
        cta: "Book the design system",
        deliverable: "Component library in your repo + Storybook documentation",
        description:
          "A design system your team actually adopts: tokens, core components and documentation built inside your stack, accessible by default and ready to grow without rework.",
        duration: "3–5 weeks",
        idealFor: "Product teams shipping inconsistent interfaces or rebuilding the same components in every feature.",
        includes: [
          "Design tokens: colour, typography, spacing and themes",
          "Core components (buttons, inputs, cards, navigation, feedback)",
          "Storybook documentation with states and usage guidance",
          "Accessibility built in: focus, contrast and keyboard support",
          "Adoption guide and handover session with your team",
        ],
        name: "Design system",
        tagline: "One visual language, zero rework",
      },
      es: {
        cta: "Reservar el design system",
        deliverable: "Librería de componentes en tu repo + documentación en Storybook",
        description:
          "Un sistema de diseño que tu equipo sí adopta: tokens, componentes core y documentación dentro de tu stack, accesible por defecto y listo para crecer sin retrabajo.",
        duration: "3–5 semanas",
        idealFor: "Equipos de producto con interfaces inconsistentes o que reconstruyen los mismos componentes en cada funcionalidad.",
        includes: [
          "Tokens de diseño: color, tipografía, espaciado y temas",
          "Componentes core (botones, inputs, tarjetas, navegación, feedback)",
          "Documentación en Storybook con estados y guía de uso",
          "Accesibilidad integrada: foco, contraste y soporte de teclado",
          "Guía de adopción y sesión de traspaso con tu equipo",
        ],
        name: "Design System",
        tagline: "Un lenguaje visual, cero retrabajo",
      },
    },
    id: "design-system",
    index: "02",
    priceEur: 2900,
    priceKind: "from",
    scopeValue: "package-design-system",
  },
  {
    copy: {
      en: {
        cta: "Book the automation",
        deliverable: "Working automation in production + measurement of the time it saves",
        description:
          "Applied AI where it pays off: an agent or automated workflow connected to your tools, with guardrails, human control and a measurable result instead of a demo.",
        duration: "2–4 weeks",
        idealFor: "Teams losing hours to repetitive work: triage, qualification, reporting or hand-offs between tools.",
        includes: [
          "Use-case selection with expected return before building anything",
          "Agent or workflow with MCP, Skills and your existing tools",
          "Integrations with your stack (CRM, email, WhatsApp, internal APIs)",
          "Guardrails, human review points and error handling",
          "Delivery in production, brief training and savings measurement",
        ],
        name: "AI & automation",
        tagline: "Hours back every week, with control",
      },
      es: {
        cta: "Reservar la automatización",
        deliverable: "Automatización funcionando en producción + medición del tiempo que ahorra",
        description:
          "IA aplicada donde compensa: un agente o flujo automatizado conectado a tus herramientas, con guardarraíles, control humano y un resultado medible en lugar de una demo.",
        duration: "2–4 semanas",
        idealFor: "Equipos que pierden horas en trabajo repetitivo: triaje, cualificación, informes o traspasos entre herramientas.",
        includes: [
          "Selección del caso de uso con retorno esperado antes de construir nada",
          "Agente o flujo con MCP, Skills y tus herramientas actuales",
          "Integraciones con tu stack (CRM, correo, WhatsApp, APIs internas)",
          "Guardarraíles, puntos de revisión humana y gestión de errores",
          "Entrega en producción, formación breve y medición del ahorro",
        ],
        name: "IA y automatización",
        tagline: "Horas de vuelta cada semana, con control",
      },
    },
    id: "ia-automatizacion",
    index: "03",
    priceEur: 1900,
    priceKind: "from",
    scopeValue: "package-ai-automation",
  },
  {
    copy: {
      en: {
        cta: "Book the full-stack system",
        deliverable: "Complete system in production: frontend, backend, database and admin",
        description:
          "Your whole product built end to end by one senior profile: interface, API, database, authentication, admin panel and deployment, with a closed scope agreed in writing before kickoff.",
        duration: "6–10 weeks",
        idealFor: "Founders and teams who need a complete system (MVP or internal tool) without hiring and coordinating separate frontend, backend and database profiles.",
        includes: [
          "Frontend: responsive interface in React/Next.js or Angular, accessible by default",
          "Backend: API, business logic, authentication and roles",
          "Database: data model, migrations and backups from day one",
          "Admin panel to manage your content and users without touching code",
          "Tests, CI and production deployment with documentation and handover",
        ],
        name: "Full-stack system",
        tagline: "Front, back and database: the whole system, one owner",
      },
      es: {
        cta: "Reservar el sistema full stack",
        deliverable: "Sistema completo en producción: frontend, backend, base de datos y panel de administración",
        description:
          "Tu producto entero construido de principio a fin por un perfil senior: interfaz, API, base de datos, autenticación, panel de administración y despliegue, con alcance cerrado acordado por escrito antes de empezar.",
        duration: "6–10 semanas",
        idealFor: "Fundadores y equipos que necesitan un sistema completo (MVP o herramienta interna) sin contratar y coordinar perfiles separados de frontend, backend y base de datos.",
        includes: [
          "Frontend: interfaz responsive en React/Next.js o Angular, accesible por defecto",
          "Backend: API, lógica de negocio, autenticación y roles",
          "Base de datos: modelo de datos, migraciones y copias de seguridad desde el primer día",
          "Panel de administración para gestionar contenido y usuarios sin tocar código",
          "Tests, CI y despliegue en producción con documentación y traspaso",
        ],
        name: "Sistema full stack",
        tagline: "Front, back y base de datos: el sistema entero, un responsable",
      },
    },
    id: "full-stack",
    index: "04",
    priceEur: 4900,
    priceKind: "from",
    scopeValue: "package-full-stack",
  }
];

export function servicePackageById(id: string | null | undefined): ServicePackage | undefined {
  return servicePackages.find((servicePackage) => servicePackage.id === id);
}

/** "490 €" / "desde 2.900 €" in Spanish, "€490" / "from €2,900" in English. */
export function formatPackagePrice(servicePackage: ServicePackage, locale: Locale): string {
  const amount = new Intl.NumberFormat(locale === "es" ? "es-ES" : "en-GB", {
    currency: "EUR",
    maximumFractionDigits: 0,
    style: "currency",
    // es-ES otherwise drops the separator in 2.900 € / 1.900 €.
    useGrouping: "always",
  }).format(servicePackage.priceEur);
  if (servicePackage.priceKind === "fixed") return amount;
  return locale === "es" ? `desde ${amount}` : `from ${amount}`;
}

/** Detail page of a package: scope, deliverables, process, timeline and FAQ. */
export function servicePackageHref(locale: Locale, servicePackage: ServicePackage): string {
  return servicePackagePath(locale, servicePackage.id);
}

export function servicePackageBySlug(locale: Locale, slug: string): ServicePackage | undefined {
  const id = servicePackageIdFromSlug(locale, slug);
  return id ? servicePackageById(id) : undefined;
}

/**
 * Booking CTA: home contact section with the package preselected in the
 * form (scope + message) through the `paquete` query parameter.
 */
export function serviceBookingHref(locale: Locale, servicePackage: ServicePackage): string {
  return `/${locale}?paquete=${servicePackage.id}#contacto`;
}

export function serviceBookingMailto(locale: Locale, servicePackage: ServicePackage): string {
  const copy = servicePackage.copy[locale];
  const subject =
    locale === "es"
      ? `Reserva: ${copy.name} (${formatPackagePrice(servicePackage, locale)})`
      : `Booking: ${copy.name} (${formatPackagePrice(servicePackage, locale)})`;
  return `mailto:hola@jmmcdevsign.com?subject=${encodeURIComponent(subject)}`;
}

/** Message prefilled in the contact form when arriving from a package CTA. */
export function serviceBookingMessage(locale: Locale, servicePackage: ServicePackage): string {
  const copy = servicePackage.copy[locale];
  const price = formatPackagePrice(servicePackage, locale);
  return locale === "es"
    ? `Hola Juanma, quiero reservar el paquete «${copy.name}» (${price}). Te cuento mi caso: `
    : `Hi Juanma, I would like to book the “${copy.name}” package (${price}). Here is my case: `;
}
