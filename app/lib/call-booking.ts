import type { Locale } from "@/app/lib/i18n";

/** Weekday slots offered for the 15-minute fit call (Europe/Madrid). */
export const callBookingTimes = ["10:00", "12:00", "16:00", "18:00"] as const;

export type CallBookingDay = {
  /** ISO date (yyyy-mm-dd) in local time. */
  isoDate: string;
  /** Localized label, e.g. "lunes, 5 de enero". */
  label: string;
};

/**
 * Next `count` weekdays (Mon–Fri) strictly after `from`, so a same-day
 * request never promises a slot that may already have passed.
 */
export function nextWeekdays(from: Date, count: number, locale: Locale): CallBookingDay[] {
  const days: CallBookingDay[] = [];
  const cursor = new Date(from.getFullYear(), from.getMonth(), from.getDate());
  const formatter = new Intl.DateTimeFormat(locale === "es" ? "es-ES" : "en-GB", {
    day: "numeric",
    month: "long",
    weekday: "long",
  });
  while (days.length < count) {
    cursor.setDate(cursor.getDate() + 1);
    const weekday = cursor.getDay();
    if (weekday === 0 || weekday === 6) continue;
    const isoDate = [
      cursor.getFullYear(),
      String(cursor.getMonth() + 1).padStart(2, "0"),
      String(cursor.getDate()).padStart(2, "0"),
    ].join("-");
    days.push({ isoDate, label: formatter.format(cursor) });
  }
  return days;
}

/**
 * Mailto that asks for the chosen slot. Honest by design: this requests the
 * call, Juanma confirms by email — nothing is booked automatically.
 */
export function callBookingMailto(locale: Locale, dayLabel: string, time: string): string {
  const subject =
    locale === "es"
      ? `Llamada de 15 min — ${dayLabel} a las ${time}`
      : `15-min call — ${dayLabel} at ${time}`;
  const body =
    locale === "es"
      ? `Hola Juanma,\n\nMe gustaría una llamada de 15 minutos el ${dayLabel} a las ${time} (hora de Madrid) para contarte mi proyecto.\n\nNombre:\nEmpresa / proyecto:\nEnlace a la web o producto:\nQué necesitas:\n\nGracias.`
      : `Hi Juanma,\n\nI would like a 15-minute call on ${dayLabel} at ${time} (Madrid time) to tell you about my project.\n\nName:\nCompany / project:\nWebsite or product link:\nWhat you need:\n\nThanks.`;
  return `mailto:hola@jmmcdevsign.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}
