import type { Locale } from "@/app/lib/i18n";

/**
 * FAQ shown visibly on the services landing (/es/servicios, /en/services).
 * The same entries feed the FAQPage JSON-LD in seo.ts, so the structured
 * data always matches what a visitor can read on the page. Answers only
 * restate facts already published on the package cards and detail pages:
 * prices, timelines, response time and the front-first scope.
 */
export const servicesFaqs: Record<Locale, readonly { answer: string; question: string }[]> = {
  en: [
    {
      answer:
        "The frontend & UX audit is a closed €490 price. The design system (from €2,900), AI & automation (from €1,900) and the full-stack system (from €4,900) are starting prices: the final scope and closed price are confirmed in writing before any work starts, so you know the total before committing.",
      question: "Are the prices closed or starting prices?",
    },
    {
      answer:
        "Product teams with a live interface that feels slow or inconsistent (audit), teams rebuilding the same components in every feature (design system), teams losing hours to repetitive work (AI & automation), and founders who need a complete system without hiring separate frontend, backend and database profiles (full-stack system).",
      question: "Who is each package for?",
    },
    {
      answer:
        "Frontend is the core: Angular, React or Next.js interfaces, design systems in Storybook, accessibility and performance. Backend, database and admin come as part of the full-stack system, not as a standalone backend service. AI automation is built with MCP, Skills and agents connected to your tools, with guardrails and human control.",
      question: "What is included — and what is not sold separately?",
    },
    {
      answer:
        "Book from the package card or by email and tell me about your product. I reply within 48 working hours with fit, scope and a closed price; then a short fit call confirms access and dates before anything starts. If it is not a fit, I tell you straight away.",
      question: "What is the next step after booking?",
    },
    {
      answer:
        "Audit: 5 working days. AI & automation: 2–4 weeks. Design system: 3–5 weeks. Full-stack system: 6–10 weeks. The delivery date is agreed in writing with the closed scope before kickoff.",
      question: "How long does each package take?",
    },
  ],
  es: [
    {
      answer:
        "La auditoría frontend y UX es precio cerrado: 490 €. El design system (desde 2.900 €), la IA y automatización (desde 1.900 €) y el sistema full stack (desde 4.900 €) son precios desde: el alcance final y el precio cerrado se confirman por escrito antes de empezar, así que conoces el total antes de comprometerte.",
      question: "¿Los precios son cerrados o precios desde?",
    },
    {
      answer:
        "Equipos con un producto en producción que se siente lento o inconsistente (auditoría), equipos que reconstruyen los mismos componentes en cada funcionalidad (design system), equipos que pierden horas en trabajo repetitivo (IA y automatización) y fundadores que necesitan un sistema completo sin contratar perfiles separados de frontend, backend y base de datos (sistema full stack).",
      question: "¿Para quién es cada paquete?",
    },
    {
      answer:
        "El núcleo es el frontend: interfaces Angular, React o Next.js, design systems en Storybook, accesibilidad y rendimiento. El backend, la base de datos y el panel de administración van dentro del sistema full stack, no como servicio backend suelto. La automatización con IA se construye con MCP, Skills y agentes conectados a tus herramientas, con guardarraíles y control humano.",
      question: "¿Qué incluye cada paquete y qué no se vende suelto?",
    },
    {
      answer:
        "Reservas desde la tarjeta del paquete o por correo y me cuentas tu producto. Te respondo en menos de 48 horas laborables con encaje, alcance y precio cerrado; después, una llamada breve de encaje confirma accesos y fechas antes de empezar. Si no encaja, te lo digo directamente.",
      question: "¿Cuál es el siguiente paso tras reservar?",
    },
    {
      answer:
        "Auditoría: 5 días laborables. IA y automatización: 2–4 semanas. Design system: 3–5 semanas. Sistema full stack: 6–10 semanas. La fecha de entrega se acuerda por escrito con el alcance cerrado antes de empezar.",
      question: "¿Cuánto tarda cada paquete?",
    },
  ],
};
