"use client";

import { usePublicCopy } from "@/app/lib/use-public-copy";
import { Badge } from "@/app/components/ui";

type CaseStep = { label: string; text: string };
type CaseStudy = { name: string; tag: string; steps: readonly CaseStep[] };

const cases: readonly CaseStudy[] = [
  {
    name: "Clinvetia",
    tag: "SaaS veterinario · IA + full stack",
    steps: [
      { label: "Problema", text: "Las clínicas veterinarias pierden consultas fuera de horario: si nadie responde al primer contacto, el cliente busca otra clínica. Clinvetia atiende ese primer contacto con triaje con IA y reserva de cita guiada." },
      { label: "Research", text: "Análisis del flujo real de una clínica: triaje de urgencias, agenda, recordatorios y correo. La conclusión fue atender ese primer contacto en la propia web con Vetia, chat con triaje con IA, sin obligar a instalar otra app, y dejar WhatsApp Business como canal en activación." },
      { label: "Decisiones", text: "Vetia, chat web con triaje con IA y cálculo de ROI obligatorio antes de reservar, agenda con calendario propio y confirmación .ics por correo, dashboard con roles, demo aislada con datos ficticios y sistema de diseño propio documentado en Storybook para mantener consistencia entre marketing y producto." },
      { label: "Iteraciones", text: "Aislamiento reforzado del rol demo tras auditoría de permisos, recuperación de contraseña nativa, reCAPTCHA clásico v3, CI en GitHub y 40 stories de componentes revisadas con el addon de accesibilidad." },
      { label: "Resultado", text: "Producto en producción en clinvetia.com con demo pública en vivo: de la estrategia de producto al despliegue, ownership full stack de frontend, backend, base de datos y diseño. WhatsApp Business en activación; métricas comerciales pendientes de publicar." },
    ],
  },
  {
    name: "jmmcdevsign.com",
    tag: "Portfolio + blog bilingüe",
    steps: [
      { label: "Problema", text: "Un portfolio que además es producto: blog técnico bilingüe, membresía, newsletter y panel de administración, sin perder una identidad visual propia y reconocible." },
      { label: "Research", text: "Benchmark de portfolios editoriales y revisión de la propia trayectoria: la base de diseño gráfico de imprenta se convirtió en un lenguaje brutalista grafito/cobre con tipografía grande y monoespaciada." },
      { label: "Decisiones", text: "Next.js con Supabase, contenido ES/EN con fallback por campo, consentimiento de cookies propio sin terceros, analítica agregada sin identificadores y vídeos de YouTube con fachada hasta pulsar reproducir." },
      { label: "Iteraciones", text: "Editor con tarjetas y versión en inglés, modal de cookies accesible, newsletter con doble confirmación, panel SaaS de usuarios y tráfico, header móvil todo iconos y loader con overlay desenfocado." },
      { label: "Resultado", text: "Web en producción con blog, newsletter y admin operativos, CI en GitHub y despliegue continuo en Vercel: arquitectura, diseño y delivery en un solo perfil senior." },
    ],
  },
];

const designs = [
  { name: "Clinvetia Glass UI", text: "Sistema visual glass para SaaS veterinario: tarjetas, calendario de reservas, calculadora ROI y plantillas de correo, documentados en Storybook.", url: "https://github.com/jmmcdevsign/ClinvetIA", stack: ["Storybook", "Radix UI", "Tailwind"] },
  { name: "Flor de Loto Glass", text: "Rediseño glass de e-commerce de floristería en Segovia a partir de la tienda real.", url: "https://github.com/jmmcdevsign/flor-d-loto-glass", stack: ["Next.js", "TypeScript", "Glassmorphism"] },
  { name: "Luxu Estate", text: "Diseño de portal inmobiliario premium generado a partir de la app creada en el repo.", url: "https://github.com/jmmcdevsign/vibecoding-luxu-estate", stack: ["TypeScript", "UI premium"] },
  { name: "Open Day Care", text: "Interfaz para gestión de guardería diseñada desde la app del repositorio.", url: "https://github.com/jmmcdevsign/open-day-care", stack: ["HTML", "UI"] },
  { name: "Dashboard NX", text: "Panel de control con sistema de componentes y estados, desde la app NX del repo.", url: "https://github.com/jmmcdevsign/dashboard-nx", stack: ["NX", "Dashboard"] },
  { name: "Liberty en Ruta", text: "Diseño de app de rutas a partir del proyecto TypeScript del repositorio.", url: "https://github.com/jmmcdevsign/liberty_en_ruta", stack: ["TypeScript", "App"] },
] as const;

export function LandingCases() {
  const t = usePublicCopy();
  return (
    <div className="grid grid-cols-1 gap-space-xl">
      <div className="grid grid-cols-1 gap-space-lg lg:grid-cols-2">
        {cases.map((item) => (
          <article className="grid min-w-0 grid-cols-1 content-start gap-space-md border border-border bg-surface-container p-space-lg" key={item.name}>
            <p className="font-mono text-mono-code uppercase tracking-[0.08em] text-accent">{t("Caso completo")} · {t(item.tag)}</p>
            <h3 className="break-words font-headline text-headline-lg uppercase text-primary">{item.name}</h3>
            {item.steps.map((step) => (
              <div className="grid grid-cols-1 gap-space-xs border-t border-border pt-space-sm" key={step.label}>
                <h4 className="font-mono text-mono-code uppercase tracking-[0.08em] text-on-surface-variant">{`{ ${t(step.label)} }`}</h4>
                <p className="text-body-md text-on-surface-variant">{t(step.text)}</p>
              </div>
            ))}
          </article>
        ))}
      </div>
      <article className="grid min-w-0 grid-cols-1 gap-space-md border border-accent bg-surface-container-low p-space-lg">
        <p className="font-mono text-mono-code uppercase tracking-[0.08em] text-accent">{t("Sistema de diseño en producción")}</p>
        <h3 className="break-words font-headline text-headline-lg uppercase text-primary">Storybook · Clinvetia</h3>
        <p className="max-w-4xl text-body-md text-on-surface-variant">{t("Sistema de diseño creado y mantenido en un entorno real con desarrollo: Storybook 11 en el repo de Clinvetia con 40 stories de componentes UI, layout, marketing y scheduling, addon de accesibilidad y componentes Radix con Tailwind. La misma práctica aplicada en banca: componentes reutilizables con Storybook en Banco Santander y en equipos de front end.")}</p>
        <div className="flex flex-wrap gap-space-xs">{["Storybook 11", "40 stories", "A11y addon", "Radix UI", "Tailwind", "Design tokens"].map((x) => <Badge key={x}>{x}</Badge>)}</div>
      </article>
      <div className="grid grid-cols-1 gap-space-md">
        <h3 className="break-words font-headline text-headline-lg uppercase text-primary">{t("Diseños")}</h3>
        <p className="text-body-md text-on-surface-variant">{t("Piezas de diseño derivadas de las apps creadas en GitHub.")}</p>
        <div className="grid grid-cols-1 gap-space-lg md:grid-cols-2 lg:grid-cols-3">
          {designs.map((d) => (
            <article className="grid min-w-0 grid-cols-1 content-start gap-space-sm border border-border bg-surface-container p-space-lg" key={d.name}>
              <h4 className="break-words font-headline text-headline-md uppercase text-primary">{d.name}</h4>
              <p className="text-body-md text-on-surface-variant">{t(d.text)}</p>
              <a className="cursor-pointer font-mono text-mono-code uppercase tracking-[0.08em] text-accent hover:text-primary" href={d.url} rel="noreferrer" target="_blank">GitHub ↗</a>
              <div className="flex flex-wrap gap-space-xs">{d.stack.map((x) => <Badge key={x}>{x}</Badge>)}</div>
            </article>
          ))}
        </div>
      </div>
    </div>
  );
}
