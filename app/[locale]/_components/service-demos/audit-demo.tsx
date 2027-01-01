"use client";

import { useState } from "react";
import type { Locale } from "@/app/lib/i18n";
import styles from "./report.module.css";

const findings = [
  {
    id: "cover", score: 53, day: 30,
    before: '<img loading="lazy" … />', after: '<img fetchPriority="high" … />',
    es: {
      area: "Rendimiento", title: "La portada llega tarde", severity: "Alta", effort: "Bajo",
      evidence: "La primera foto tarda 4,2 s en aparecer en móvil. El navegador espera demasiado para pedir la imagen que ocupa casi toda la pantalla.",
      impact: "Los visitantes pueden abandonar la página antes de ver el estudio.",
      fix: "Cargar la foto principal con prioridad alta y servir un tamaño adecuado a cada pantalla.",
      action: "Priorizar la portada y medir de nuevo el LCP.",
    },
    en: {
      area: "Performance", title: "The cover appears late", severity: "High", effort: "Low",
      evidence: "The first photo takes 4.2 s to appear on mobile. The browser requests the largest image on the screen too late.",
      impact: "Visitors may leave before they see the studio.",
      fix: "Prioritise the cover photo and serve the right size for each screen.",
      action: "Prioritise the cover and measure LCP again.",
    },
  },
  {
    id: "focus", score: 68, day: 30,
    before: 'button:focus { outline: 0 }', after: 'button:focus-visible { outline: 2px solid }',
    es: {
      area: "Accesibilidad", title: "El horario pierde el foco", severity: "Alta", effort: "Bajo",
      evidence: "Al recorrer el horario con Tab es imposible saber qué hora se va a reservar al pulsar Intro.",
      impact: "Quien usa el teclado puede reservar una hora equivocada.",
      fix: "Dibujar un contorno de alto contraste para el foco de teclado, distinto de la selección.",
      action: "Recuperar el foco visible en todos los turnos.",
    },
    en: {
      area: "Accessibility", title: "Focus disappears in the schedule", severity: "High", effort: "Low",
      evidence: "When tabbing through the schedule, there is no way to tell which slot Enter will book.",
      impact: "Keyboard users may book the wrong slot.",
      fix: "Add a high-contrast keyboard focus outline that is distinct from the selected state.",
      action: "Restore visible focus on all slots.",
    },
  },
  {
    id: "price", score: 74, day: 60,
    before: 'total = hourlyRate', after: 'total = hourlyRate * hours',
    es: {
      area: "Experiencia UX", title: "El total se descubre al final", severity: "Media", effort: "Medio",
      evidence: "Para una sesión de dos horas, el resumen muestra la tarifa de una sola hora hasta el último paso.",
      impact: "Al ver que el precio se duplica, el cliente puede abandonar la reserva.",
      fix: "Mostrar el cálculo completo al cambiar la duración. Dejar el importe junto a la confirmación.",
      action: "Validar el nuevo resumen con sesiones de distinta duración.",
    },
    en: {
      area: "User experience", title: "The total appears too late", severity: "Medium", effort: "Medium",
      evidence: "For a two-hour shoot, the summary shows the hourly rate until the last step.",
      impact: "Customers may abandon the booking when the price doubles at checkout.",
      fix: "Show the calculation as soon as the duration changes. Keep the total next to the confirmation.",
      action: "Test the new summary with different session lengths.",
    },
  },
  {
    id: "state", score: 81, day: 90,
    before: "cart.slot ≠ calendar.slot", after: "const slot = booking.slot",
    es: {
      area: "Arquitectura", title: "Dos horarios para una reserva", severity: "Media", effort: "Alto",
      evidence: "Calendario y resumen mantienen copias de la hora. Al volver atrás y escoger las 11:00, el resumen todavía muestra las 10:00.",
      impact: "El cliente y el estudio pueden esperar la misma sesión a horas distintas.",
      fix: "Leer la hora de la misma reserva en las dos vistas y probar los cambios de turno.",
      action: "Unificar el estado y automatizar la prueba del cambio de hora.",
    },
    en: {
      area: "Architecture", title: "One booking, two times", severity: "Medium", effort: "High",
      evidence: "Calendar and summary keep separate copies of the time. Going back and choosing 11:00 leaves 10:00 in the summary.",
      impact: "The client and the studio may expect the same shoot at different times.",
      fix: "Read the time from the same booking in both views and test slot changes.",
      action: "Unify booking state and automate rescheduling tests.",
    },
  },
] as const;

type Finding = typeof findings[number];

const priorityByDay = {
  30: { es: "Alta", en: "High" },
  60: { es: "Media", en: "Medium" },
  90: { es: "Baja", en: "Low" },
};

function Evidence({ id, fixed, es }: { id: Finding["id"]; fixed: boolean; es: boolean }) {
  switch (id) {
    case "cover":
      return (
        <div className={styles.cover}>
          {fixed ? (
            <svg viewBox="0 0 180 72" aria-hidden="true" preserveAspectRatio="xMidYMid slice">
              <rect width="180" height="72" fill="#eedec2" />
              <circle cx="112" cy="27" r="20" fill="#e55425" />
              <path d="M0 72V53L48 21L92 53L131 35L180 52V72Z" fill="#8f6e5f" />
              <path d="M0 72V64L58 46L90 57L146 36L180 56V72Z" fill="#272523" />
            </svg>
          ) : <span>···</span>}
          <span>{fixed ? (es ? "1,8 s" : "1.8 s") : (es ? "4,2 s" : "4.2 s")}</span>
        </div>
      );
    case "focus":
      return <div className={styles.hours}>09:00 <span className={fixed ? styles.focus : undefined}>10:00</span> 11:00</div>;
    case "price":
      return <span>{fixed ? (es ? "2 h × 60 € = 120 €" : "2 h × €60 = €120") : (es ? "2 h · 60 €/h" : "2 h · €60/h")}</span>;
    case "state":
      return <span>11:00 → {fixed ? "11:00" : "10:00"}</span>;
  }
}

export default function AuditDemo({ locale }: { locale: Locale }) {
  const es = locale === "es";
  const [selected, select] = useState<Finding>(findings[0]);
  const copy = selected[locale];
  return (
    <div className={styles.panel}>
      <div className={styles.summary}>
        <h2>{es ? "Informe de reservas" : "Booking audit"}</h2>
        <p>{es ? "4 hallazgos · Prioridad inmediata para la portada y el foco de teclado." : "4 findings · Address the cover and keyboard focus first."}</p>
      </div>
      <div className={styles.scores} role="group" aria-label={es ? "Áreas del informe" : "Report areas"}>
        {findings.map(f => (
          <button
            type="button"
            key={f.id}
            onClick={() => select(f)}
            aria-pressed={selected.id === f.id}
            aria-label={f[locale].area}
            aria-describedby={`score-${f.id}`}
          >
            <span className={styles.gauge} style={{ backgroundImage: `conic-gradient(var(--sys-color-accent-text) ${f.score}%, var(--sys-color-border) 0)` }}>
              <span id={`score-${f.id}`}>{f.score}<span className="sr-only"> / 100</span></span>
            </span>
            {f[locale].area}
          </button>
        ))}
      </div>
      <p className={styles.vitals}>Core Web Vitals <b>LCP {es ? "4,2" : "4.2"} s</b><b>INP 180 ms</b><b>CLS {es ? "0,08" : "0.08"}</b></p>
      <div className={styles.review} aria-live="polite">
        <article className={styles.stack}>
          <div className={styles.label}>
            {es ? "Prioridad" : "Priority"} · {priorityByDay[selected.day][locale]} / {es ? "Gravedad" : "Severity"} · {copy.severity} / {es ? "Esfuerzo" : "Effort"} · {copy.effort}
          </div>
          <h3>{copy.title}</h3>
          <p>{copy.evidence}</p>
          <p><strong>{es ? "Impacto" : "Impact"}</strong> · {copy.impact}</p>
          <p><strong>{es ? "Recomendación" : "Recommendation"}</strong> · {copy.fix}</p>
        </article>
        <div className={styles.compare}>
          {(["before", "after"] as const).map(stage => (
            <figure key={stage}>
              <figcaption className={styles.label}>
                {stage === "before" ? (es ? "Antes" : "Before") : (es ? "Propuesta" : "Proposed")}
              </figcaption>
              <div className={styles.sample}><Evidence id={selected.id} es={es} fixed={stage === "after"} /></div>
              <code>{selected[stage]}</code>
            </figure>
          ))}
        </div>
      </div>
      <h2>{es ? "Plan de acción" : "Action plan"}</h2>
      <ol className={styles.roadmap}>
        {[30, 60, 90].map(day => (
          <li key={day} data-current={day === selected.day}>
            <strong>{day} {es ? "días" : "days"}</strong>
            {findings.filter(f => f.day === day).map(f => <p key={f.id}>{f[locale].action}</p>)}
          </li>
        ))}
      </ol>
    </div>
  );
}
