"use client";

import { useState, useSyncExternalStore } from "react";

import type { Locale } from "@/app/lib/i18n";
import {
  callBookingMailto,
  callBookingTimes,
  nextWeekdays,
  type CallBookingDay,
} from "@/app/lib/call-booking";

const copy = {
  en: {
    body: "Pick a weekday slot and your email app opens with the request ready to send. I confirm by email — nothing is booked automatically.",
    cta: "Request this slot by email",
    dayLabel: "Day (Mon–Fri)",
    eyebrow: "[ CALL // 15 MINUTES ]",
    timeLabel: "Time (Madrid)",
    title: "Book a 15-minute call",
  },
  es: {
    body: "Elige una franja de lunes a viernes y se abre tu correo con la solicitud lista para enviar. Te confirmo por correo: no se reserva nada automáticamente.",
    cta: "Pedir esta franja por correo",
    dayLabel: "Día (L–V)",
    eyebrow: "[ LLAMADA // 15 MINUTOS ]",
    timeLabel: "Hora (Madrid)",
    title: "Reserva una llamada de 15 minutos",
  },
} as const;

const emptyDays: CallBookingDay[] = [];
const daysCache = new Map<Locale, CallBookingDay[]>();

function subscribeToDays(): () => void {
  return () => {};
}

function serverDays(): CallBookingDay[] {
  return emptyDays;
}

function clientDays(locale: Locale): CallBookingDay[] {
  const cached = daysCache.get(locale);
  if (cached) return cached;
  const days = nextWeekdays(new Date(), 5, locale);
  daysCache.set(locale, days);
  return days;
}

const selectClassName =
  "min-h-12 w-full cursor-pointer bg-surface-container-low px-space-md py-3 font-mono text-mono-code text-on-surface transition-colors hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent focus:bg-surface-container-highest";

/**
 * Weekday slot picker for a 15-minute fit call. No paid scheduler: it builds
 * a prefilled email to hola@jmmcdevsign.com and Juanma confirms by email.
 * Days are computed after mount so server and client markup never disagree.
 */
export function CallBooking({ locale }: Readonly<{ locale: Locale }>) {
  const labels = copy[locale];
  const days = useSyncExternalStore(subscribeToDays, () => clientDays(locale), serverDays);
  const [dayIndex, setDayIndex] = useState(0);
  const [time, setTime] = useState<string>(callBookingTimes[0]);

  const day = days[dayIndex] ?? days[0];

  return (
    <div className="grid grid-cols-1 gap-space-md border border-border bg-surface-container p-space-lg text-left" id="reserva-llamada">
      <div className="grid grid-cols-1 gap-space-xs">
        <p className="font-mono text-mono-code uppercase tracking-[0.16em] text-accent-text">{labels.eyebrow}</p>
        <h3 className="font-headline text-headline-md uppercase text-primary">{labels.title}</h3>
        <p className="text-body-sm text-on-surface-variant">{labels.body}</p>
      </div>
      <div className="grid grid-cols-1 gap-space-md sm:grid-cols-2">
        <div className="grid grid-cols-1 gap-space-xs">
          <label className="font-mono text-mono-code uppercase text-on-surface-variant" htmlFor="call-booking-day">
            {labels.dayLabel}
          </label>
          <select
            className={selectClassName}
            id="call-booking-day"
            onChange={(event) => setDayIndex(Number(event.target.value))}
            value={dayIndex}
          >
            {days.map((candidate, index) => (
              <option key={candidate.isoDate} value={index}>
                {candidate.label}
              </option>
            ))}
          </select>
        </div>
        <div className="grid grid-cols-1 gap-space-xs">
          <label className="font-mono text-mono-code uppercase text-on-surface-variant" htmlFor="call-booking-time">
            {labels.timeLabel}
          </label>
          <select
            className={selectClassName}
            id="call-booking-time"
            onChange={(event) => setTime(event.target.value)}
            value={time}
          >
            {callBookingTimes.map((candidate) => (
              <option key={candidate} value={candidate}>
                {candidate}
              </option>
            ))}
          </select>
        </div>
      </div>
      <a
        aria-disabled={!day}
        className="inline-flex min-h-12 cursor-pointer items-center justify-center gap-space-sm border-2 border-accent px-space-lg text-center font-headline text-label-caps uppercase tracking-[0.08em] text-primary transition-colors hover:bg-accent hover:text-primary-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        href={day ? callBookingMailto(locale, day.label, time) : "mailto:hola@jmmcdevsign.com"}
      >
        <span aria-hidden="true">✦</span>
        {labels.cta}
      </a>
    </div>
  );
}
