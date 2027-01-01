import type { Locale } from "@/app/lib/i18n";
import type { ServicePackageId } from "@/app/lib/service-packages";

export const serviceDemoIntro: Record<ServicePackageId, Record<Locale, string>> = {
  auditoria: {
    es: "Elige un área del informe de Lumen para comparar el problema con su solución y ver qué conviene arreglar primero.",
    en: "Choose an area of the Lumen report to compare a problem with its solution and see what to fix first.",
  },
  "design-system": {
    es: "Personaliza los componentes del estudio Lumen y comprueba cómo cambia la pantalla de reserva.",
    en: "Customise Lumen Studio’s components and see your changes applied to the booking screen.",
  },
  "ia-automatizacion": {
    es: "Elige una solicitud y ejecuta el flujo de Lumen. Revisa la respuesta antes de confirmar la reserva.",
    en: "Pick a request and run Lumen’s workflow. Review the reply before confirming the booking.",
  },
  "full-stack": {
    es: "Solicita una hora en el estudio Lumen. Pasa a Administración para aprobarla y vuelve a Cliente para ver el resultado.",
    en: "Request an hour at Lumen Studio. Switch to Administration to approve it, then return to Client to see the result.",
  },
};
