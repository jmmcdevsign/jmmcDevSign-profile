import { describe, expect, it } from "vitest";

import { localePath } from "@/app/lib/i18n";
import { servicePackageDetails } from "@/app/lib/service-package-details";
import {
  formatPackagePrice,
  serviceBookingHref,
  serviceBookingMailto,
  serviceBookingMessage,
  servicePackageById,
  servicePackageBySlug,
  servicePackageHref,
  servicePackages,
} from "@/app/lib/service-packages";
import { serviceDemoPath, servicesPath } from "@/app/lib/services-paths";
import { projectScopes } from "@/app/[locale]/_components/contact-scopes";

describe("service packages", () => {
  it("sells the four approved packages at the approved prices", () => {
    expect(servicePackages.map(({ id, priceEur, priceKind }) => ({ id, priceEur, priceKind }))).toEqual([
      { id: "auditoria", priceEur: 490, priceKind: "fixed" },
      { id: "design-system", priceEur: 2900, priceKind: "from" },
      { id: "ia-automatizacion", priceEur: 1900, priceKind: "from" },
      { id: "full-stack", priceEur: 4900, priceKind: "from" },
    ]);
  });

  it("formats closed and starting prices per locale", () => {
    const [audit, designSystem, automation, fullStack] = servicePackages;
    expect(formatPackagePrice(audit, "es")).toMatch(/^490\s€$/u);
    expect(formatPackagePrice(designSystem, "es")).toMatch(/^desde 2\.900\s€$/u);
    expect(formatPackagePrice(automation, "es")).toMatch(/^desde 1\.900\s€$/u);
    expect(formatPackagePrice(audit, "en")).toBe("€490");
    expect(formatPackagePrice(designSystem, "en")).toBe("from €2,900");
    expect(formatPackagePrice(automation, "en")).toBe("from €1,900");
    expect(formatPackagePrice(fullStack, "es")).toMatch(/^desde 4\.900\s€$/u);
    expect(formatPackagePrice(fullStack, "en")).toBe("from €4,900");
  });

  it("has complete ES and EN copy for every package", () => {
    for (const servicePackage of servicePackages) {
      for (const locale of ["es", "en"] as const) {
        const copy = servicePackage.copy[locale];
        expect(copy.name.length).toBeGreaterThan(0);
        expect(copy.description.length).toBeGreaterThan(40);
        expect(copy.includes.length).toBeGreaterThanOrEqual(4);
        expect(copy.cta.length).toBeGreaterThan(0);
      }
      expect(servicePackage.copy.es.name).not.toBe(servicePackage.copy.en.description);
    }
  });

  it("localizes the services slug and translates it when switching language", () => {
    expect(servicesPath("es")).toBe("/es/servicios");
    expect(servicesPath("en")).toBe("/en/services");
    expect(localePath("/es/servicios", "en")).toBe("/en/services");
    expect(localePath("/es/servicios/sistema-full-stack", "en")).toBe("/en/services/full-stack-system");
    expect(localePath("/en/services/frontend-ux-audit", "es")).toBe("/es/servicios/auditoria-frontend-ux");
    expect(localePath("/en/services/ai-automation", "es")).toBe("/es/servicios/ia-automatizacion");
    expect(localePath("/es/servicios", "es")).toBe("/es/servicios");
  });

  it.each([
    ["auditoria", "auditoria-frontend-ux", "frontend-ux-audit"],
    ["design-system", "design-system", "design-system"],
    ["ia-automatizacion", "ia-automatizacion", "ai-automation"],
    ["full-stack", "sistema-full-stack", "full-stack-system"],
  ] as const)("keeps %s on its demo when switching languages", (id, spanishSlug, englishSlug) => {
    const es = `/es/servicios/${spanishSlug}/demo`;
    const en = `/en/services/${englishSlug}/demo`;
    expect(serviceDemoPath("es", id)).toBe(es);
    expect(serviceDemoPath("en", id)).toBe(en);
    expect(localePath(es, "en")).toBe(en);
    expect(localePath(`${en}?from=portfolio#demo`, "es")).toBe(`${es}?from=portfolio#demo`);
  });

  it("links each package to its detail page and to a prefilled booking contact", () => {
    const audit = servicePackages[0];
    expect(servicePackageHref("es", audit)).toBe("/es/servicios/auditoria-frontend-ux");
    expect(servicePackageHref("en", audit)).toBe("/en/services/frontend-ux-audit");
    expect(servicePackageHref("es", servicePackages[3])).toBe("/es/servicios/sistema-full-stack");
    expect(servicePackageHref("en", servicePackages[3])).toBe("/en/services/full-stack-system");
    expect(servicePackageBySlug("es", "sistema-full-stack")?.id).toBe("full-stack");
    expect(servicePackageBySlug("en", "sistema-full-stack")).toBeUndefined();
    expect(servicePackageBySlug("es", "no-existe")).toBeUndefined();
    expect(serviceBookingHref("es", audit)).toBe("/es?paquete=auditoria#contacto");
    expect(serviceBookingHref("en", audit)).toBe("/en?paquete=auditoria#contacto");
    expect(serviceBookingMessage("es", audit)).toContain("Auditoría frontend y UX");
    expect(serviceBookingMessage("en", audit)).toContain("Frontend & UX audit");
    expect(decodeURIComponent(serviceBookingMailto("es", audit))).toContain("subject=Reserva:");
  });

  it("preselects a real contact scope for every package", () => {
    const scopeValues = projectScopes.map((scope) => scope.value);
    for (const servicePackage of servicePackages) {
      expect(scopeValues).toContain(servicePackage.scopeValue);
      expect(servicePackageById(servicePackage.id)).toBe(servicePackage);
    }
    expect(servicePackageById("no-existe")).toBeUndefined();
    expect(servicePackageById(null)).toBeUndefined();
  });

  it("has complete detail (scope, deliverables, process, timeline, FAQ) in ES and EN", () => {
    for (const servicePackage of servicePackages) {
      for (const locale of ["es", "en"] as const) {
        const detail = servicePackageDetails[servicePackage.id][locale];
        expect(detail.scope.length).toBeGreaterThanOrEqual(4);
        expect(detail.notIncluded.length).toBeGreaterThanOrEqual(3);
        expect(detail.deliverables.length).toBeGreaterThanOrEqual(4);
        expect(detail.process.length).toBeGreaterThanOrEqual(4);
        expect(detail.timeline.length).toBeGreaterThan(10);
        expect(detail.faqs.length).toBeGreaterThanOrEqual(4);
        for (const faq of detail.faqs) {
          expect(faq.question.length).toBeGreaterThan(5);
          expect(faq.answer.length).toBeGreaterThan(40);
        }
      }
    }
    // The full-stack package really is the whole system: front, back and database.
    const fullStackScope = servicePackageDetails["full-stack"].es.scope.join(" ").toLowerCase();
    expect(fullStackScope).toContain("frontend");
    expect(fullStackScope).toContain("backend");
    expect(fullStackScope).toContain("base de datos");
  });
});
