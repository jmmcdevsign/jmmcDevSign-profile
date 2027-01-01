"use client";

import dynamic from "next/dynamic";
import { useState } from "react";
import type { Locale } from "@/app/lib/i18n";
import type { ServicePackageId } from "@/app/lib/service-packages";

const demos = {
  auditoria: dynamic(() => import("./audit-demo")),
  "design-system": dynamic(() => import("./design-demo")),
  "ia-automatizacion": dynamic(() => import("./automation-demo")),
  "full-stack": dynamic(() => import("./booking-demo")),
};

export function DemoStudio({ locale, packageId }: { locale: Locale; packageId: ServicePackageId }) {
  const [revision, reset] = useState(0);
  const Demo = demos[packageId];
  const es = locale === "es";

  return (
    <div className="border border-border bg-surface-lowest">
      <div className="flex flex-wrap items-center justify-between gap-x-space-lg gap-y-space-xs border-b border-border bg-surface-container px-space-md py-space-sm sm:px-space-lg">
        <div className="flex items-center gap-space-sm font-headline text-xl tracking-[0.14em]">
          <svg aria-hidden="true" width="28" height="28" viewBox="0 0 32 32" fill="currentColor" className="text-accent-text">
            {[0, 60, 120, 180, 240, 300].map((angle) => (
              <path d="M16 1 28 8 15 8 9 12Z" transform={`rotate(${angle} 16 16)`} key={angle} />
            ))}
          </svg>
          LUMEN
        </div>
        <span className="order-last w-full font-mono text-mono-code uppercase tracking-wider text-on-surface-variant sm:order-none sm:mr-auto sm:w-auto">
          {es ? "Estudio fotográfico · Datos simulados" : "Photo studio · Simulated data"}
        </span>
        <button type="button" className="min-h-11 font-mono text-mono-code uppercase hover:text-accent-text" onClick={() => reset(n => n + 1)}>
          <span aria-hidden="true">↺ </span>{es ? "Reiniciar demo" : "Reset demo"}
        </button>
        <span role="status" className="sr-only">
          {revision > 0 && <span key={revision}>{es ? "Demo reiniciada" : "Demo reset"}</span>}
        </span>
      </div>
      <Demo key={revision} locale={locale} />
    </div>
  );
}
