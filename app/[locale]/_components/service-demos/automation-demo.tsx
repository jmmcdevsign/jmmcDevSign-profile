"use client";

import { useRef, useState } from "react";
import type { Locale } from "@/app/lib/i18n";
import styles from "./automation-demo.module.css";

const cases = {
  standard: { name: "Alex Vega", time: "10:00", es: "Hora libre", en: "Open slot" },
  conflict: { name: "Julia Serra", time: "12:00", es: "Hora ocupada", en: "Busy slot" },
  offline: { name: "Marc Vidal", time: "14:00", es: "Fallo de agenda", en: "Calendar error" },
};

type Scenario = keyof typeof cases;
type Stage = "ready" | "error" | "review" | "declined" | "done";
const steps = {
  es: ["Solicitud", "Extracción", "Agenda", "Revisión humana", "Registro"],
  en: ["Request", "Extraction", "Calendar", "Human review", "Record"],
};

function Flow({ locale, stage }: { locale: Locale; stage: Stage }) {
  const active = { ready: 0, error: 2, review: 3, declined: 3, done: 5 }[stage];
  return (
    <ol className={styles.flow} aria-label={locale === "es" ? "Diagrama del flujo" : "Workflow diagram"}>
      {steps[locale].map((step, index) => (
        <li key={step} data-complete={index < active} aria-current={index === active ? "step" : undefined}>
          <span aria-hidden="true">{index < active ? "✓" : index + 1}</span>{step}
        </li>
      ))}
    </ol>
  );
}

function runSummary(stage: Stage, conflict: boolean, es: boolean) {
  switch (stage) {
    case "ready": return es ? "Solicitud recibida" : "Request received";
    case "error": return es ? "Agenda sin conexión" : "Calendar offline";
    case "review": return es ? "Revisa la respuesta" : "Review the reply";
    case "declined": return es ? "En revisión manual" : "In manual review";
    case "done":
      if (conflict) return es ? "Alternativa propuesta" : "Alternative proposed";
      return es ? "Reserva confirmada" : "Booking confirmed";
  }
}

export default function AutomationDemo({ locale }: { locale: Locale }) {
  const es = locale === "es";
  const [scenario, setScenario] = useState<Scenario>("standard");
  const [stage, setStage] = useState<Stage>("ready");
  const primaryAction = useRef<HTMLButtonElement>(null);
  const request = cases[scenario];
  const conflict = scenario === "conflict";
  const response = conflict
    ? (es ? "Las 12:00 ya están ocupadas. ¿Te vendría bien a las 13:00?" : "12:00 is taken. Would 13:00 work for you?")
    : (es ? `Te confirmamos la reserva del 18 de junio a las ${request.time}. El total es de 60 €.`
          : `Your booking for 18 June at ${request.time} is confirmed. The total is €60.`);
  const reviewed = stage === "review" || stage === "done" || stage === "declined";
  const actions = {
    ready: { label: es ? "Ejecutar flujo" : "Run workflow", next: scenario === "offline" ? "error" : "review" },
    error: { label: es ? "Reconectar y reintentar" : "Reconnect and retry", next: "review" },
    review: { label: es ? "Aprobar respuesta" : "Approve reply", next: "done" },
    declined: { label: es ? "Probar de nuevo" : "Try again", next: "ready" },
    done: { label: es ? "Probar de nuevo" : "Try again", next: "ready" },
  } as const;
  const action = actions[stage];
  const outcome = runSummary(stage, conflict, es);

  return (
    <div className={styles.panel}>
      <div className={styles.options} role="group" aria-label={es ? "Escenarios" : "Scenarios"}>
        {(Object.keys(cases) as Scenario[]).map(key => (
          <button type="button" key={key} aria-pressed={key === scenario} onClick={() => {
            setScenario(key);
            setStage("ready");
          }}>{cases[key][locale]}</button>
        ))}
      </div>
      <Flow locale={locale} stage={stage} />
      <div className={styles.columns}>
        <section>
          <h2 className={styles.label}>{es ? "Entrada · Correo" : "Inbox · Email"}</h2>
          <div className={styles.mail}>
            <strong>{request.name}</strong>
            <p>{es ? `Hola, ¿puedo reservar el estudio una hora el 18 de junio a las ${request.time} para una sesión de retrato?`
              : `Hi, can I book the studio for a one-hour portrait shoot at ${request.time} on 18 June?`}</p>
          </div>
          <p className={styles.hint}>{es ? "La agenda se consulta automáticamente. Tú decides si se envía la respuesta simulada." : "Availability is checked automatically. You decide whether to send the simulated reply."}</p>
        </section>
        <section>
          <h2 className={styles.label}>{es ? "Control del flujo" : "Workflow controls"}</h2>
          <h3 role="status">{outcome}</h3>
          {stage === "ready" && <p>{es ? "El agente identificará la fecha, la hora y la duración de la sesión." : "The agent will identify the date, time and length of the shoot."}</p>}
          {stage === "error" && <p>{es ? "No se pudo consultar la disponibilidad. No se ha enviado nada. Vuelve a conectar la agenda para continuar." : "Unable to check availability. Nothing was sent. Reconnect the calendar to continue."}</p>}
          {reviewed && <blockquote>{response}</blockquote>}
          {stage === "declined" && <p>{es ? "Borrador retenido. La agenda sigue intacta." : "Draft held. The calendar is unchanged."}</p>}
          {stage === "done" && (
            <p className={styles.hint}>{es ? "Ahorro estimado por solicitud" : "Estimated saving per request"} · {scenario === "offline" ? "8 − 3 = 5 min" : "8 − 1 = 7 min"} ({es ? "manual − asistido" : "manual − assisted"})</p>
          )}
          <div className={styles.actions}>
            <button type="button" ref={primaryAction} onClick={() => setStage(action.next)}>{action.label}</button>
            {stage === "review" && (
              <button type="button" onClick={() => {
                setStage("declined");
                primaryAction.current?.focus();
              }}>{es ? "Derivar a una persona" : "Hand off to staff"}</button>
            )}
          </div>
        </section>
        <section>
          <h2 className={styles.label}>{es ? "Registro de ejecución" : "Execution log"}</h2>
          <ol className={styles.log}>
            <li>{es ? "Correo recibido" : "Email received"} · {request.name}</li>
            {stage !== "ready" && <li>{es ? "Retrato · 18 jun" : "Portrait · 18 Jun"} · {request.time} · 1 h</li>}
            {scenario === "offline" && stage !== "ready" && <li>{es ? "Agenda no disponible" : "Calendar unavailable"}</li>}
            {reviewed && <>
              {scenario === "offline" && <li>{es ? "Conexión recuperada" : "Connection restored"}</li>}
              <li>{conflict ? (es ? "Ocupada · 13:00 libre" : "Taken · 13:00 free") : (es ? "Hora disponible" : "Slot available")}</li>
              <li>{es ? "Borrador preparado" : "Draft prepared"}</li>
            </>}
            {stage === "declined" && <li>{es ? "Asignada al equipo" : "Assigned to staff"}</li>}
            {stage === "done" && <li>{conflict
              ? (es ? "CRM · Pendiente de respuesta, sin reserva" : "CRM · Awaiting reply, no booking")
              : (es ? `Agenda actualizada · ${request.time} · 60 €` : `Calendar updated · ${request.time} · €60`)}</li>}
          </ol>
        </section>
      </div>
    </div>
  );
}
