import type { Locale } from "@/app/lib/i18n";
import type { ServicePackageId } from "@/app/lib/service-packages";

/**
 * Full detail shown on each package page (/es/servicios/<slug>,
 * /en/services/<slug>): scope, what is not included, deliverables,
 * process, timeline and FAQ. Kept apart from service-packages.ts so the
 * cards stay light and this copy can grow without touching pricing.
 */

export type ServicePackageDetail = {
  deliverables: readonly string[];
  faqs: readonly { answer: string; question: string }[];
  needsFromYou: readonly string[];
  notIncluded: readonly string[];
  process: readonly { detail: string; title: string }[];
  scope: readonly string[];
  timeline: string;
};

export const servicePackageDetails: Record<ServicePackageId, Record<Locale, ServicePackageDetail>> = {
  auditoria: {
    en: {
      deliverables: [
        "Prioritised report (PDF or shared doc) with evidence: screenshots, metrics and code references for every finding",
        "Quick-wins list you can apply this week without a refactor",
        "30/60/90-day roadmap ordered by impact and effort",
        "60-minute walkthrough session to go through the report and answer questions",
      ],
      faqs: [
        {
          answer:
            "No. The audit is a closed €490 price for the scope on this page. If your product is much larger than one main app, I tell you before booking and we agree any change in writing first.",
          question: "Is the €490 really a closed price?",
        },
        {
          answer:
            "Read-only access to the repository and a staging or production URL is enough. If you cannot share code, the audit covers the live product, performance and UX, and the report states that limit.",
          question: "Do you need access to our code?",
        },
        {
          answer:
            "No, the audit is diagnosis and plan. If you want, the roadmap is written so your team (or I, in a separate package) can execute it without redoing the analysis.",
          question: "Does the audit include fixing what you find?",
        },
        {
          answer:
            "Five working days from when I have the access and links. The walkthrough session is booked in the same week the report is delivered.",
          question: "When does the five-day timeline start?",
        },
      ],
      needsFromYou: [
        "Link to the live product (and staging if it exists)",
        "Read-only repository access, or a screen-share session if that is not possible",
        "The two or three flows that matter most: signup, checkout, booking…",
      ],
      notIncluded: [
        "Implementing the fixes (that is a separate, quoted phase)",
        "Full redesign or new visual identity",
        "Backend, infrastructure or security audit beyond what the frontend exposes",
        "More than one product/app in the same audit",
      ],
      process: [
        {
          detail: "You book, send the links and access, and tell me which flows hurt most.",
          title: "Booking and access",
        },
        {
          detail: "Code, architecture, performance, accessibility and UX review on real routes, with evidence for each finding.",
          title: "Review (days 1–4)",
        },
        {
          detail: "Prioritised report with quick wins and a 30/60/90-day roadmap, delivered on day five.",
          title: "Report (day 5)",
        },
        {
          detail: "60-minute session to walk through the findings and decide what to tackle first.",
          title: "Walkthrough session",
        },
      ],
      scope: [
        "Frontend code and architecture review (Angular, React or Next.js): structure, state, dead code and technical debt",
        "Performance and Core Web Vitals on the real routes your users hit, not a synthetic home page",
        "Accessibility check against WCAG criteria: focus, contrast, keyboard and semantics",
        "UX and visual consistency of the key flows: where users hesitate, drop off or get confused",
        "Prioritised action plan: quick wins first, then a 30/60/90-day roadmap",
      ],
      timeline: "5 working days from access. Report on day five, walkthrough session the same week.",
    },
    es: {
      deliverables: [
        "Informe priorizado (PDF o documento compartido) con evidencia: capturas, métricas y referencias al código en cada hallazgo",
        "Lista de victorias rápidas que puedes aplicar esta semana sin refactorizar",
        "Hoja de ruta 30/60/90 días ordenada por impacto y esfuerzo",
        "Sesión de revisión de 60 minutos para recorrer el informe y resolver dudas",
      ],
      faqs: [
        {
          answer:
            "No. La auditoría es precio cerrado de 490 € para el alcance de esta página. Si tu producto es mucho más grande que una app principal, te lo digo antes de reservar y cualquier cambio se acuerda por escrito primero.",
          question: "¿Los 490 € son de verdad precio cerrado?",
        },
        {
          answer:
            "Basta acceso de solo lectura al repositorio y una URL de staging o producción. Si no puedes compartir código, la auditoría cubre el producto en vivo, rendimiento y UX, y el informe deja constancia de ese límite.",
          question: "¿Necesitas acceso a nuestro código?",
        },
        {
          answer:
            "No, la auditoría es diagnóstico y plan. Si quieres, la hoja de ruta queda escrita para que tu equipo (o yo, en otro paquete) la ejecute sin repetir el análisis.",
          question: "¿La auditoría incluye arreglar lo que encuentres?",
        },
        {
          answer:
            "Cinco días laborables desde que tengo los accesos y enlaces. La sesión de revisión se reserva la misma semana en que se entrega el informe.",
          question: "¿Cuándo empieza a contar el plazo de cinco días?",
        },
      ],
      needsFromYou: [
        "Enlace al producto en producción (y a staging si existe)",
        "Acceso de solo lectura al repositorio, o una sesión compartiendo pantalla si no es posible",
        "Los dos o tres flujos que más importan: registro, pago, reserva…",
      ],
      notIncluded: [
        "Implementar los arreglos (es una fase aparte, con presupuesto)",
        "Rediseño completo o nueva identidad visual",
        "Auditoría de backend, infraestructura o seguridad más allá de lo que expone el frontend",
        "Más de un producto/app en la misma auditoría",
      ],
      process: [
        {
          detail: "Reservas, me pasas enlaces y accesos, y me cuentas qué flujos duelen más.",
          title: "Reserva y accesos",
        },
        {
          detail: "Revisión de código, arquitectura, rendimiento, accesibilidad y UX en rutas reales, con evidencia en cada hallazgo.",
          title: "Revisión (días 1–4)",
        },
        {
          detail: "Informe priorizado con victorias rápidas y hoja de ruta 30/60/90 días, entregado el quinto día.",
          title: "Informe (día 5)",
        },
        {
          detail: "Sesión de 60 minutos para recorrer los hallazgos y decidir qué atacar primero.",
          title: "Sesión de revisión",
        },
      ],
      scope: [
        "Revisión de código y arquitectura frontend (Angular, React o Next.js): estructura, estado, código muerto y deuda técnica",
        "Rendimiento y Core Web Vitals en las rutas reales que usan tus usuarios, no en una home sintética",
        "Comprobación de accesibilidad con criterios WCAG: foco, contraste, teclado y semántica",
        "UX y consistencia visual de los flujos clave: dónde el usuario duda, abandona o se pierde",
        "Plan de acción priorizado: primero victorias rápidas, después hoja de ruta 30/60/90 días",
      ],
      timeline: "5 días laborables desde los accesos. Informe el quinto día y sesión de revisión la misma semana.",
    },
  },
  "design-system": {
    en: {
      deliverables: [
        "Component library living in your repository, in your stack (React or Angular)",
        "Design tokens (colour, typography, spacing, themes) as code, not as a static file",
        "Storybook documentation: every component with states, variants and usage guidance",
        "Adoption guide: how to migrate existing screens and how to add new components",
        "Handover session with your team and a written list of agreed next steps",
      ],
      faqs: [
        {
          answer:
            "It depends on how many core components and themes you need and whether a Figma source exists. The starting price covers the core set on this page; the closed price is confirmed in writing after a short scoping call, before any work starts.",
          question: "What does the final price depend on?",
        },
        {
          answer:
            "Yes. Tokens are extracted from your current brand and screens so the system looks like your product, not like a generic template. If there is no design source, we define the tokens together in the first week.",
          question: "Can you build it from our existing design?",
        },
        {
          answer:
            "The core set covers what most screens need. Extra components are quoted as a fixed list before building them, so you always know the price before committing.",
          question: "What if we need more components later?",
        },
        {
          answer:
            "Yes, with your permission: components are built to be adopted, and the adoption guide includes a migration order for your most-used screens.",
          question: "Will our team be able to maintain it?",
        },
      ],
      needsFromYou: [
        "Access to the repository and the stack where the system will live",
        "Figma files or reference screens, if they exist",
        "One person on your side to review components each week",
      ],
      notIncluded: [
        "Redesigning every existing screen (migration is guided, not executed screen by screen)",
        "Brand identity or logo design",
        "Components outside the agreed core list (quoted separately)",
        "Ongoing maintenance after handover (available as a separate agreement)",
      ],
      process: [
        {
          detail: "Inventory of current screens and components, token extraction and the agreed core list with a closed price.",
          title: "Audit and scope (week 1)",
        },
        {
          detail: "Tokens and foundation components first, reviewed with your team before building on top of them.",
          title: "Tokens and foundations",
        },
        {
          detail: "Core components with states and accessibility built in, documented in Storybook as they land.",
          title: "Components and Storybook",
        },
        {
          detail: "Adoption guide, migration order for existing screens and a handover session with your team.",
          title: "Adoption and handover",
        },
      ],
      scope: [
        "Design tokens: colour, typography, spacing, radius and light/dark themes where needed",
        "Core components: buttons, inputs, selects, cards, navigation, modals, feedback and empty/loading/error states",
        "Accessibility built in: visible focus, contrast, keyboard support and correct semantics",
        "Storybook documentation with states, variants and do/don't usage guidance",
        "Adoption guide and handover session so your team ships with it from day one",
      ],
      timeline: "3–5 weeks depending on the core list. Weekly review with your team; dates agreed in writing before kickoff.",
    },
    es: {
      deliverables: [
        "Librería de componentes viviendo en tu repositorio, en tu stack (React o Angular)",
        "Tokens de diseño (color, tipografía, espaciado, temas) como código, no como archivo estático",
        "Documentación en Storybook: cada componente con estados, variantes y guía de uso",
        "Guía de adopción: cómo migrar las pantallas actuales y cómo añadir componentes nuevos",
        "Sesión de traspaso con tu equipo y lista escrita de siguientes pasos acordados",
      ],
      faqs: [
        {
          answer:
            "Depende de cuántos componentes core y temas necesites y de si existe una fuente en Figma. El precio desde cubre el conjunto core de esta página; el precio cerrado se confirma por escrito tras una llamada breve de alcance, antes de empezar.",
          question: "¿De qué depende el precio final?",
        },
        {
          answer:
            "Sí. Los tokens se extraen de tu marca y tus pantallas actuales para que el sistema se parezca a tu producto, no a una plantilla genérica. Si no hay fuente de diseño, definimos los tokens juntos la primera semana.",
          question: "¿Puedes construirlo desde nuestro diseño actual?",
        },
        {
          answer:
            "El conjunto core cubre lo que necesitan la mayoría de pantallas. Los componentes extra se presupuestan como lista cerrada antes de construirlos, así siempre sabes el precio antes de comprometerte.",
          question: "¿Y si luego necesitamos más componentes?",
        },
        {
          answer:
            "Sí. Los componentes se construyen para ser adoptados y la guía de adopción incluye un orden de migración para tus pantallas más usadas.",
          question: "¿Nuestro equipo podrá mantenerlo?",
        },
      ],
      needsFromYou: [
        "Acceso al repositorio y al stack donde vivirá el sistema",
        "Archivos de Figma o pantallas de referencia, si existen",
        "Una persona de tu lado para revisar componentes cada semana",
      ],
      notIncluded: [
        "Rediseñar todas las pantallas actuales (la migración se guía, no se ejecuta pantalla a pantalla)",
        "Identidad de marca o diseño de logo",
        "Componentes fuera de la lista core acordada (se presupuestan aparte)",
        "Mantenimiento continuo tras el traspaso (disponible como acuerdo aparte)",
      ],
      process: [
        {
          detail: "Inventario de pantallas y componentes actuales, extracción de tokens y lista core acordada con precio cerrado.",
          title: "Auditoría y alcance (semana 1)",
        },
        {
          detail: "Tokens y componentes base primero, revisados con tu equipo antes de construir encima.",
          title: "Tokens y base",
        },
        {
          detail: "Componentes core con estados y accesibilidad integrada, documentados en Storybook según aterrizan.",
          title: "Componentes y Storybook",
        },
        {
          detail: "Guía de adopción, orden de migración de pantallas actuales y sesión de traspaso con tu equipo.",
          title: "Adopción y traspaso",
        },
      ],
      scope: [
        "Tokens de diseño: color, tipografía, espaciado, radios y temas claro/oscuro donde hagan falta",
        "Componentes core: botones, inputs, selects, tarjetas, navegación, modales, feedback y estados vacío/carga/error",
        "Accesibilidad integrada: foco visible, contraste, soporte de teclado y semántica correcta",
        "Documentación en Storybook con estados, variantes y guía de uso (qué hacer y qué no)",
        "Guía de adopción y sesión de traspaso para que tu equipo lo use desde el primer día",
      ],
      timeline: "3–5 semanas según la lista core. Revisión semanal con tu equipo; fechas acordadas por escrito antes de empezar.",
    },
  },
  "ia-automatizacion": {
    en: {
      deliverables: [
        "Working agent or automated workflow in production, connected to your tools",
        "Guardrails and human review points documented: what it can do alone and what needs approval",
        "Error handling and a fallback path when the AI or an integration fails",
        "Brief training for your team and a written operating guide",
        "Measurement of the time saved, compared with the manual process",
      ],
      faqs: [
        {
          answer:
            "We pick one use case with a measurable return first (triage, qualification, reporting, hand-offs). If the numbers do not add up in the scoping call, I tell you and we do not build it.",
          question: "How do we know it will pay off?",
        },
        {
          answer:
            "No. Sensitive actions stay behind human review points, and the guardrails define what the agent must never do or say. You approve the limits before it touches real data.",
          question: "Will the AI act on its own without control?",
        },
        {
          answer:
            "It connects to what you already use: CRM, email, WhatsApp, calendars or internal APIs, through MCP, Skills or direct integrations. Your data stays in your tools and accounts.",
          question: "Does it work with our current tools?",
        },
        {
          answer:
            "The final price depends on the number of integrations and the complexity of the flow. It is confirmed in writing after the scoping call; third-party API or model costs are yours and are estimated up front.",
          question: "What does the final price depend on?",
        },
      ],
      needsFromYou: [
        "The repetitive process as it works today, with real examples",
        "Access to the tools to connect (test accounts are fine to start)",
        "One person to review outputs during the first weeks",
      ],
      notIncluded: [
        "More than one use case in the same package (each extra flow is quoted separately)",
        "Training or fine-tuning your own models",
        "Third-party costs: model/API usage, WhatsApp or CRM licences",
        "24/7 support after delivery (available as a separate agreement)",
      ],
      process: [
        {
          detail: "We measure the manual process, pick the use case with the clearest return and agree scope and closed price.",
          title: "Use case and return (week 1)",
        },
        {
          detail: "Agent or workflow built against test data, with guardrails and human review points from the start.",
          title: "Build with guardrails",
        },
        {
          detail: "Connection to your real tools, error handling and a supervised run with your team reviewing outputs.",
          title: "Integrate and supervise",
        },
        {
          detail: "Production launch, brief training, operating guide and savings measurement against the manual baseline.",
          title: "Launch and measure",
        },
      ],
      scope: [
        "Use-case selection with expected return estimated before building anything",
        "Agent or workflow with MCP, Skills and your existing tools",
        "Integrations with your stack: CRM, email, WhatsApp, calendar or internal APIs",
        "Guardrails, human review points and error handling so it fails safe, not silently",
        "Delivery in production, brief training and measurement of the time it saves",
      ],
      timeline: "2–4 weeks for one use case. Supervised run before full launch; dates agreed in writing before kickoff.",
    },
    es: {
      deliverables: [
        "Agente o flujo automatizado funcionando en producción, conectado a tus herramientas",
        "Guardarraíles y puntos de revisión humana documentados: qué puede hacer solo y qué necesita aprobación",
        "Gestión de errores y camino de respaldo cuando la IA o una integración falla",
        "Formación breve para tu equipo y guía de operación por escrito",
        "Medición del tiempo ahorrado, comparado con el proceso manual",
      ],
      faqs: [
        {
          answer:
            "Primero elegimos un caso de uso con retorno medible (triaje, cualificación, informes, traspasos). Si los números no salen en la llamada de alcance, te lo digo y no lo construimos.",
          question: "¿Cómo sabemos que compensará?",
        },
        {
          answer:
            "No. Las acciones sensibles quedan detrás de puntos de revisión humana y los guardarraíles definen lo que el agente nunca debe hacer ni decir. Tú apruebas los límites antes de que toque datos reales.",
          question: "¿La IA actuará sola sin control?",
        },
        {
          answer:
            "Se conecta a lo que ya usas: CRM, correo, WhatsApp, calendario o APIs internas, mediante MCP, Skills o integraciones directas. Tus datos se quedan en tus herramientas y cuentas.",
          question: "¿Funciona con nuestras herramientas actuales?",
        },
        {
          answer:
            "El precio final depende del número de integraciones y la complejidad del flujo. Se confirma por escrito tras la llamada de alcance; los costes de APIs o modelos de terceros son tuyos y se estiman antes.",
          question: "¿De qué depende el precio final?",
        },
      ],
      needsFromYou: [
        "El proceso repetitivo tal como funciona hoy, con ejemplos reales",
        "Acceso a las herramientas a conectar (cuentas de prueba valen para empezar)",
        "Una persona para revisar resultados durante las primeras semanas",
      ],
      notIncluded: [
        "Más de un caso de uso en el mismo paquete (cada flujo extra se presupuesta aparte)",
        "Entrenar o afinar modelos propios",
        "Costes de terceros: uso de modelos/APIs, licencias de WhatsApp o CRM",
        "Soporte 24/7 tras la entrega (disponible como acuerdo aparte)",
      ],
      process: [
        {
          detail: "Medimos el proceso manual, elegimos el caso de uso con retorno más claro y acordamos alcance y precio cerrado.",
          title: "Caso de uso y retorno (semana 1)",
        },
        {
          detail: "Agente o flujo construido contra datos de prueba, con guardarraíles y revisión humana desde el inicio.",
          title: "Construcción con guardarraíles",
        },
        {
          detail: "Conexión a tus herramientas reales, gestión de errores y marcha supervisada con tu equipo revisando resultados.",
          title: "Integración y supervisión",
        },
        {
          detail: "Lanzamiento en producción, formación breve, guía de operación y medición del ahorro frente al proceso manual.",
          title: "Lanzamiento y medición",
        },
      ],
      scope: [
        "Selección del caso de uso con retorno esperado estimado antes de construir nada",
        "Agente o flujo con MCP, Skills y tus herramientas actuales",
        "Integraciones con tu stack: CRM, correo, WhatsApp, calendario o APIs internas",
        "Guardarraíles, puntos de revisión humana y gestión de errores para que falle seguro, no en silencio",
        "Entrega en producción, formación breve y medición del tiempo que ahorra",
      ],
      timeline: "2–4 semanas para un caso de uso. Marcha supervisada antes del lanzamiento completo; fechas acordadas por escrito antes de empezar.",
    },
  },
  "full-stack": {
    en: {
      deliverables: [
        "Complete system in production at your domain: frontend, backend API and database working together",
        "Source code in your repository, with CI and automated tests on the critical flows",
        "Database with migrations, seed data and backups configured",
        "Admin panel to manage users and content without touching code",
        "Documentation to run, deploy and evolve the system, plus a handover session",
      ],
      faqs: [
        {
          answer:
            "The starting price covers a focused system: one main user flow, authentication with roles, admin panel and the integrations agreed in scope. More flows, payments, complex integrations or data migration move the price; the closed price is confirmed in writing after the scoping phase, before building.",
          question: "What does the final price depend on?",
        },
        {
          answer:
            "The stack is chosen for your case and explained before kickoff: typically React/Next.js or Angular on the front, an API backend and a relational database (for example PostgreSQL/Supabase), deployed where it fits your budget. No exotic technology you cannot maintain later.",
          question: "Which technologies will you use?",
        },
        {
          answer:
            "Yes. The code lives in your repository and the accounts (hosting, database, domain) are yours from day one. Documentation and handover are part of the package so another developer can continue without me.",
          question: "Do we own the code and the accounts?",
        },
        {
          answer:
            "Yes. If you already have a design, a frontend or an API, the scoping phase audits what is reusable and the package covers only what is missing, priced accordingly.",
          question: "We already have part of it built. Can you complete it?",
        },
        {
          answer:
            "Weekly demos from the first milestone, so you see the real system growing instead of a big reveal at the end. Scope changes are quoted before building them, never after.",
          question: "How do we follow progress?",
        },
      ],
      needsFromYou: [
        "What the system must do, in plain words: users, main flow and what success looks like",
        "Domain and accounts in your name (hosting, database) or permission to set them up for you",
        "One decision-maker available for a short weekly review",
        "Content, texts and legal pages, or a list of what is still missing",
      ],
      notIncluded: [
        "Native mobile apps (the system is a responsive web app; an app can be quoted later)",
        "Massive data migration from legacy systems (small imports are agreed in scope)",
        "Copywriting, legal texts or brand identity design",
        "Third-party costs: hosting, database, email, payment or API fees",
        "Ongoing maintenance and new features after handover (available as a separate agreement)",
      ],
      process: [
        {
          detail: "Flows, users and data defined in plain language, with a written scope, closed price and delivery date before building.",
          title: "Scope and architecture (weeks 1–2)",
        },
        {
          detail: "Database model, API and authentication first, then the interface on top: the system works end to end early, then grows by milestones.",
          title: "Build by milestones",
        },
        {
          detail: "Short demo every week on a staging URL, with your feedback folded into the next milestone.",
          title: "Weekly demos",
        },
        {
          detail: "Tests on critical flows, security and performance checks, production deployment on your domain and accounts.",
          title: "Hardening and launch",
        },
        {
          detail: "Documentation, admin training and a handover session so your team operates it without depending on me.",
          title: "Handover",
        },
      ],
      scope: [
        "Frontend: responsive, accessible interface in React/Next.js or Angular, with loading, empty and error states covered",
        "Backend: API with business logic, validation, authentication, roles and permissions",
        "Database: data model, migrations, seed data and backups from day one",
        "Admin panel: manage users, content and the data your operation needs",
        "Agreed integrations: email, payments, calendar or third-party APIs named in the written scope",
        "Tests, CI, production deployment, basic technical SEO for public pages and documentation",
      ],
      timeline: "6–10 weeks depending on scope. Weekly demos, milestone dates and the closed price agreed in writing before kickoff.",
    },
    es: {
      deliverables: [
        "Sistema completo en producción en tu dominio: frontend, API backend y base de datos funcionando juntos",
        "Código fuente en tu repositorio, con CI y tests automáticos en los flujos críticos",
        "Base de datos con migraciones, datos semilla y copias de seguridad configuradas",
        "Panel de administración para gestionar usuarios y contenido sin tocar código",
        "Documentación para ejecutar, desplegar y evolucionar el sistema, más sesión de traspaso",
      ],
      faqs: [
        {
          answer:
            "El precio desde cubre un sistema enfocado: un flujo principal de usuario, autenticación con roles, panel de administración y las integraciones acordadas en el alcance. Más flujos, pagos, integraciones complejas o migración de datos mueven el precio; el precio cerrado se confirma por escrito tras la fase de alcance, antes de construir.",
          question: "¿De qué depende el precio final?",
        },
        {
          answer:
            "El stack se elige para tu caso y se explica antes de empezar: normalmente React/Next.js o Angular en el front, un backend API y una base de datos relacional (por ejemplo PostgreSQL/Supabase), desplegado donde encaje con tu presupuesto. Nada de tecnología exótica que luego no puedas mantener.",
          question: "¿Qué tecnologías usarás?",
        },
        {
          answer:
            "Sí. El código vive en tu repositorio y las cuentas (hosting, base de datos, dominio) son tuyas desde el primer día. La documentación y el traspaso forman parte del paquete para que otro desarrollador pueda continuar sin mí.",
          question: "¿El código y las cuentas son nuestros?",
        },
        {
          answer:
            "Sí. Si ya tienes diseño, frontend o API, la fase de alcance audita qué es reutilizable y el paquete cubre solo lo que falta, con el precio ajustado a eso.",
          question: "Ya tenemos parte construida. ¿Puedes completarla?",
        },
        {
          answer:
            "Demos semanales desde el primer hito, para que veas el sistema real crecer en lugar de una gran entrega al final. Los cambios de alcance se presupuestan antes de construirlos, nunca después.",
          question: "¿Cómo seguimos el avance?",
        },
      ],
      needsFromYou: [
        "Qué debe hacer el sistema, en palabras llanas: usuarios, flujo principal y qué sería éxito",
        "Dominio y cuentas a tu nombre (hosting, base de datos) o permiso para crearlas por ti",
        "Una persona que decida, disponible para una revisión semanal breve",
        "Contenido, textos y páginas legales, o la lista de lo que aún falta",
      ],
      notIncluded: [
        "Apps móviles nativas (el sistema es una web responsive; una app se puede presupuestar después)",
        "Migración masiva de datos desde sistemas antiguos (importaciones pequeñas se acuerdan en el alcance)",
        "Redacción de textos, textos legales o diseño de identidad de marca",
        "Costes de terceros: hosting, base de datos, correo, pagos o APIs",
        "Mantenimiento continuo y funcionalidades nuevas tras el traspaso (disponible como acuerdo aparte)",
      ],
      process: [
        {
          detail: "Flujos, usuarios y datos definidos en lenguaje llano, con alcance por escrito, precio cerrado y fecha de entrega antes de construir.",
          title: "Alcance y arquitectura (semanas 1–2)",
        },
        {
          detail: "Modelo de datos, API y autenticación primero, y la interfaz encima: el sistema funciona de extremo a extremo pronto y crece por hitos.",
          title: "Construcción por hitos",
        },
        {
          detail: "Demo breve cada semana en una URL de staging, con tu feedback incorporado al siguiente hito.",
          title: "Demos semanales",
        },
        {
          detail: "Tests en flujos críticos, revisión de seguridad y rendimiento, y despliegue en producción en tu dominio y tus cuentas.",
          title: "Endurecimiento y lanzamiento",
        },
        {
          detail: "Documentación, formación en el panel y sesión de traspaso para que tu equipo lo opere sin depender de mí.",
          title: "Traspaso",
        },
      ],
      scope: [
        "Frontend: interfaz responsive y accesible en React/Next.js o Angular, con estados de carga, vacío y error cubiertos",
        "Backend: API con lógica de negocio, validación, autenticación, roles y permisos",
        "Base de datos: modelo de datos, migraciones, datos semilla y copias de seguridad desde el primer día",
        "Panel de administración: gestiona usuarios, contenido y los datos que tu operación necesita",
        "Integraciones acordadas: correo, pagos, calendario o APIs de terceros nombradas en el alcance escrito",
        "Tests, CI, despliegue en producción, SEO técnico básico en páginas públicas y documentación",
      ],
      timeline: "6–10 semanas según el alcance. Demos semanales, fechas por hito y precio cerrado acordados por escrito antes de empezar.",
    },
  },
};
