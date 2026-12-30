import { describe, expect, it } from "vitest";

import { localePath } from "@/app/lib/i18n";
import {
  formatPackagePrice,
  serviceBookingHref,
  serviceBookingMailto,
  serviceBookingMessage,
  servicePackageById,
  servicePackageHref,
  servicePackages,
} from "@/app/lib/service-packages";
import { servicesPath } from "@/app/lib/services-paths";
import { projectScopes } from "@/app/[locale]/_components/contact-scopes";

describe("service packages", () => {
  it("sells the three approved packages at the approved prices", () => {
    expect(servicePackages.map(({ id, priceEur, priceKind }) => ({ id, priceEur, priceKind }))).toEqual([
      { id: "auditoria", priceEur: 490, priceKind: "fixed" },
      { id: "design-system", priceEur: 2900, priceKind: "from" },
      { id: "ia-automatizacion", priceEur: 1900, priceKind: "from" },
    ]);
  });

  it("formats closed and starting prices per locale", () => {
    const [audit, designSystem, automation] = servicePackages;
    expect(formatPackagePrice(audit, "es")).toMatch(/^490\s€$/u);
    expect(formatPackagePrice(designSystem, "es")).toMatch(/^desde 2\.900\s€$/u);
    expect(formatPackagePrice(automation, "es")).toMatch(/^desde 1\.900\s€$/u);
    expect(formatPackagePrice(audit, "en")).toBe("€490");
    expect(formatPackagePrice(designSystem, "en")).toBe("from €2,900");
    expect(formatPackagePrice(automation, "en")).toBe("from €1,900");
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
    expect(localePath("/en/services#auditoria", "es")).toBe("/es/servicios#auditoria");
    expect(localePath("/es/servicios", "es")).toBe("/es/servicios");
  });

  it("links each package to its anchor and to a prefilled booking contact", () => {
    const audit = servicePackages[0];
    expect(servicePackageHref("es", audit)).toBe("/es/servicios#auditoria");
    expect(servicePackageHref("en", audit)).toBe("/en/services#auditoria");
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
});
