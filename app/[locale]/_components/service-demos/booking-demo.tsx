"use client";

import { useRef, useState } from "react";

import type { Locale } from "@/app/lib/i18n";
import styles from "@/app/[locale]/_components/service-demos/booking-demo.module.css";

type Booking = { hour: number; confirmed: boolean };
type Client = { name: string; suspended: boolean; booking: Booking | null };
type Schedule = { clients: Client[]; blocked: number[] };

const initialSchedule: Schedule = {
  clients: [
    { name: "Alex Vega", suspended: false, booking: null },
    { name: "Inés Vidal", suspended: false, booking: { hour: 12, confirmed: true } },
    { name: "Leo Cruz", suspended: false, booking: { hour: 15, confirmed: true } },
  ],
  blocked: [16],
};
const hours = [9, 10, 11, 12, 13, 14, 15, 16, 17];
const hourlyRate = 60;
const time = (hour: number) => `${String(hour).padStart(2, "0")}:00`;
const isBooked = (schedule: Schedule, hour: number) =>
  schedule.clients.some((client) => client.booking?.hour === hour);
const isAvailable = (schedule: Schedule, hour: number) =>
  !schedule.blocked.includes(hour) && !isBooked(schedule, hour);

function bookingHint(locale: Locale, client: Client, editing: boolean, hour?: number) {
  const es = locale === "es";
  if (client.suspended) return es
    ? "Tu cuenta no admite nuevas reservas. Puedes reactivarla en Administración."
    : "Your account cannot make new bookings. Enable it in Administration.";
  if (hour === undefined) return es
    ? "No quedan horas libres. Abre otra franja desde Administración."
    : "No free slots. Open a time slot in Administration.";
  if (editing) return es
    ? "Elige otra hora. Cada cambio requiere una nueva aprobación."
    : "Choose another time. Each change needs approval again.";
  if (!client.booking) return es
    ? "Elige una hora para tu sesión. Una reserva por cliente y día."
    : "Choose a time for your shoot. One booking per client per day.";
  if (client.booking.confirmed) return es
    ? "Tu sesión está confirmada. Te esperamos en el estudio."
    : "Your session is confirmed. See you at the studio.";
  return es
    ? "Solicitud registrada. Entra en Administración para aprobarla."
    : "Request received. Switch to Administration to approve it.";
}

function Slots({ locale, schedule, selection, onSelect, manage = false }: {
  locale: Locale;
  schedule: Schedule;
  selection?: number;
  onSelect?: (hour: number) => void;
  manage?: boolean;
}) {
  const es = locale === "es";
  return (
    <div className={styles.grid} role="group" aria-label={es ? "Horario del estudio" : "Studio hours"}>
      {hours.map((hour) => {
        const taken = isBooked(schedule, hour);
        const blocked = schedule.blocked.includes(hour);
        const label = taken ? (es ? "Ocupada" : "Booked") : blocked ? (es ? "Cerrada" : "Closed") : (es ? "Libre" : "Available");
        return (
          <button
            type="button"
            key={hour}
            className={styles.slot}
            disabled={!onSelect || taken || (!manage && blocked)}
            aria-pressed={manage ? blocked : selection === hour}
            onClick={() => onSelect?.(hour)}
          >
            {time(hour)}
            <span className={styles.caption}>{manage && !taken ? (
              blocked ? (es ? "Abrir" : "Open") : (es ? "Cerrar" : "Close")
            ) : label}</span>
          </button>
        );
      })}
    </div>
  );
}

function ClientView({ locale, schedule, client, update }: {
  locale: Locale;
  schedule: Schedule;
  client: Client;
  update: (client: Client) => void;
}) {
  const es = locale === "es";
  const { booking, suspended } = client;
  const scheduleTitle = useRef<HTMLHeadingElement>(null);
  const ticketTitle = useRef<HTMLHeadingElement>(null);
  const [editing, setEditing] = useState(false);
  const availableHours = hours.filter((value) => isAvailable(schedule, value));
  const [hour, setHour] = useState<number | undefined>(() =>
    booking?.hour ?? (availableHours.includes(10) ? 10 : availableHours[0]),
  );
  const choosing = !booking || editing;
  const canBook = !suspended && hour !== undefined && availableHours.includes(hour);
  const canEdit = !suspended && availableHours.length > 0;
  const status = booking?.confirmed ? (es ? "Confirmada" : "Confirmed") : (es ? "Pendiente" : "Pending");
  return (
    <div className={styles.split}>
      <div className="grid content-start gap-space-md">
        <div className={styles.row}>
          <h2 className={styles.title} ref={scheduleTitle} tabIndex={-1}>{es ? "18 de junio" : "18 June"}</h2>
          <span className={styles.caption}>Madrid · 09:00 — 18:00</span>
        </div>
        <Slots
          locale={locale}
          schedule={schedule}
          selection={hour}
          onSelect={choosing && !suspended ? setHour : undefined}
        />
        <p className="text-body-md" role="status">
          {bookingHint(locale, client, editing, hour)}
          {booking && !suspended && !canEdit && (
            <span className="block">{es
              ? "No hay otras horas libres. Abre otra franja desde Administración."
              : "No other slots are available. Open a time slot in Administration."}</span>
          )}
        </p>
      </div>
      <section className={styles.ticket}>
        <div className={styles.row}>
          <h3 className={styles.caption} ref={ticketTitle} tabIndex={-1}>{es ? "Estudio 01" : "Studio 01"}</h3>
          <span className={styles.barcode} aria-hidden="true" />
        </div>
        <p className={styles.range}>{hour === undefined ? "—" : `${time(hour)} – ${time(hour + 1)}`}</p>
        <div className={styles.row}>
          <strong>{client.name}</strong>
          <span>1 h · {es ? `${hourlyRate} €` : `€${hourlyRate}`}</span>
        </div>
        <div className={styles.actions}>
          {choosing ? (
            <button type="button" className={styles.primary} disabled={!canBook} onClick={() => {
              if (!canBook) return;
              update({ ...client, booking: { hour, confirmed: false } });
              setEditing(false);
              ticketTitle.current?.focus();
            }}>
              {editing ? (es ? "Guardar cambios" : "Save changes") : (es ? "Solicitar reserva" : "Request booking")}
            </button>
          ) : (
            <>
              <strong className={styles.caption}>{status}</strong>
              <button type="button" className={styles.primary} disabled={!canEdit} onClick={() => {
                setEditing(true);
                scheduleTitle.current?.focus();
              }}>
                {es ? "Modificar" : "Edit"}
              </button>
              <button type="button" onClick={() => {
                update({ ...client, booking: null });
                scheduleTitle.current?.focus();
              }}>
                {es ? "Cancelar reserva" : "Cancel booking"}
              </button>
            </>
          )}
          {editing && booking && (
            <button type="button" onClick={() => {
              setEditing(false);
              setHour(booking.hour);
              ticketTitle.current?.focus();
            }}>
              {es ? "Descartar" : "Discard"}
            </button>
          )}
        </div>
      </section>
    </div>
  );
}

function AdminView({ locale, schedule, update, toggleHour, readOnly }: {
  locale: Locale;
  schedule: Schedule;
  update: (client: Client) => void;
  toggleHour: (hour: number) => void;
  readOnly: boolean;
}) {
  const es = locale === "es";
  const [section, setSection] = useState<"bookings" | "clients" | "hours">("bookings");
  const metricsList = useRef<HTMLDListElement>(null);
  const bookings = schedule.clients.filter((client) => client.booking);
  const confirmed = bookings.filter((client) => client.booking?.confirmed).length;
  const metrics = [
    [es ? "Pendientes" : "Pending", bookings.length - confirmed],
    [es ? "Horas libres" : "Free hours", hours.length - bookings.length - schedule.blocked.length],
    [es ? "Confirmado" : "Confirmed", es ? `${confirmed * hourlyRate} €` : `€${confirmed * hourlyRate}`],
  ];
  return (
    <div className="grid gap-space-lg">
      <h2 className={styles.title}>{es ? "Agenda del 18 de junio" : "18 June schedule"}</h2>
      <dl className={styles.grid} ref={metricsList} tabIndex={-1} aria-live="polite">
        {metrics.map(([label, total]) => (
          <div className={styles.metric} key={label}>
            <dt className={styles.caption}>{label}</dt>
            <dd className={styles.title}>{total}</dd>
          </div>
        ))}
      </dl>
      <div className={styles.switcher}>
        {(["bookings", "clients", "hours"] as const).map((id, index) => (
          <button key={id} type="button" aria-pressed={section === id} onClick={() => setSection(id)}>
            {(es ? ["Reservas", "Clientes", "Horario"] : ["Bookings", "Clients", "Hours"])[index]}
          </button>
        ))}
      </div>
      {readOnly && <p role="status">{es ? "Solo consulta. Elige el rol de gestor para hacer cambios." : "Read only. Select the manager role to make changes."}</p>}
      {section === "hours" ? (
        <Slots locale={locale} schedule={schedule} manage onSelect={readOnly ? undefined : toggleHour} />
      ) : (
        <ul>
          {section === "bookings" && bookings.length === 0 && <li>{es ? "No hay reservas." : "No bookings."}</li>}
          {(section === "bookings" ? bookings : schedule.clients).map((client) => {
            const { name, suspended, booking } = client;
            return (
              <li key={name} className={styles.record} aria-label={name}>
                <strong>{name}</strong>
                {section === "clients" ? (
                  <>
                    <span>{suspended ? (es ? "Cuenta suspendida" : "Suspended") : (es ? "Cuenta activa" : "Active")}</span>
                    <button className={styles.control} type="button" disabled={readOnly} onClick={() => update({ ...client, suspended: !suspended })}>
                      {suspended ? (es ? "Reactivar" : "Enable") : (es ? "Suspender" : "Suspend")}
                    </button>
                  </>
                ) : booking && (
                  <>
                    <span>{time(booking.hour)} · {booking.confirmed ? (es ? "Confirmada" : "Confirmed") : (es ? "Pendiente" : "Pending")}</span>
                    <div className="flex flex-wrap gap-space-sm">
                      {!booking.confirmed && (
                        <button className={styles.primary} type="button" disabled={readOnly} onClick={() => {
                          update({ ...client, booking: { ...booking, confirmed: true } });
                          metricsList.current?.focus();
                        }}>
                          {es ? "Aprobar" : "Approve"}
                        </button>
                      )}
                      <button className={styles.control} type="button" disabled={readOnly} onClick={() => {
                        update({ ...client, booking: null });
                        metricsList.current?.focus();
                      }}>
                        {es ? "Cancelar" : "Cancel"}
                      </button>
                    </div>
                  </>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

export default function BookingDemo({ locale }: { locale: Locale }) {
  const es = locale === "es";
  const [admin, setAdmin] = useState(false);
  const [readOnly, setReadOnly] = useState(false);
  const [schedule, setSchedule] = useState(initialSchedule);
  const [clientIndex, setClientIndex] = useState(0);
  const client = schedule.clients[clientIndex];

  function update(next: Client) {
    if (admin && readOnly) return;
    setSchedule({ ...schedule, clients: schedule.clients.map((item) => item.name === next.name ? next : item) });
  }

  function toggleHour(hour: number) {
    if (!admin || readOnly || isBooked(schedule, hour)) return;
    const { blocked } = schedule;
    setSchedule({ ...schedule, blocked: blocked.includes(hour) ? blocked.filter((item) => item !== hour) : [...blocked, hour] });
  }

  return (
    <div className={styles.panel}>
      <div className={styles.row}>
        <div className={styles.switcher} role="group" aria-label={es ? "Vista" : "View"}>
          <button type="button" aria-pressed={!admin} onClick={() => setAdmin(false)}>{es ? "Cliente" : "Client"}</button>
          <button type="button" aria-pressed={admin} onClick={() => setAdmin(true)}>{es ? "Administración" : "Administration"}</button>
        </div>
        {admin ? (
          <select className={styles.control} aria-label={es ? "Rol" : "Role"} value={readOnly ? "reader" : "manager"} onChange={(event) => setReadOnly(event.target.value === "reader")}>
            <option value="manager">{es ? "Gestor" : "Manager"}</option>
            <option value="reader">{es ? "Solo lectura" : "Read only"}</option>
          </select>
        ) : (
          <select className={styles.control} aria-label={es ? "Perfil" : "Profile"} value={clientIndex} onChange={(event) => setClientIndex(Number(event.target.value))}>
            {schedule.clients.map(({ name }, index) => <option value={index} key={name}>{name}</option>)}
          </select>
        )}
      </div>
      {admin ? (
        <AdminView locale={locale} schedule={schedule} update={update} toggleHour={toggleHour} readOnly={readOnly} />
      ) : (
        <ClientView key={client.name} locale={locale} schedule={schedule} client={client} update={update} />
      )}
    </div>
  );
}
