import { render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

vi.mock("next/link", () => ({
  useLinkStatus: () => ({ pending: false }),
  default: ({ children, href, ...props }: { children: React.ReactNode; href: string }) => (
    <a href={href} {...props}>
      {children}
    </a>
  ),
}));

import { ServicePackageDetail, ServicePackages, ServicesCtaBanner, ServicesLanding } from "@/app/[locale]/_components/service-packages";
import { servicePackageHref, servicePackages } from "@/app/lib/service-packages";

describe("service packages section", () => {
  it("shows the four packages with prices and links to each detail page in Spanish", () => {
    render(<ServicePackages locale="es" />);

    expect(screen.getByRole("heading", { name: "Auditoría frontend y UX" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Design System" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "IA y automatización" })).toBeInTheDocument();
    expect(screen.getByText(/^490\s€$/u)).toBeInTheDocument();
    expect(screen.getByText(/^desde 2\.900\s€$/u)).toBeInTheDocument();
    expect(screen.getByText(/^desde 1\.900\s€$/u)).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Sistema full stack" })).toBeInTheDocument();
    expect(screen.getByText(/^desde 4\.900\s€$/u)).toBeInTheDocument();

    const viewLinks = screen.getAllByRole("link", { name: /Ver el paquete .+ \(.+\)/u });
    expect(viewLinks.map((link) => link.getAttribute("href"))).toEqual([
      "/es/servicios/auditoria-frontend-ux",
      "/es/servicios/design-system",
      "/es/servicios/ia-automatizacion",
      "/es/servicios/sistema-full-stack",
    ]);
  });

  it("shows the packages in English with euro prices", () => {
    render(<ServicePackages locale="en" />);

    expect(screen.getByRole("heading", { name: "Frontend & UX audit" })).toBeInTheDocument();
    expect(screen.getByText("€490")).toBeInTheDocument();
    expect(screen.getByText("from €2,900")).toBeInTheDocument();
    expect(screen.getByText("from €1,900")).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Full-stack system" })).toBeInTheDocument();
    expect(screen.getByText("from €4,900")).toBeInTheDocument();
    expect(screen.getAllByRole("link", { name: /View the .+ package \(.+\)/u })[0]).toHaveAttribute(
      "href",
      "/en/services/frontend-ux-audit",
    );
  });
});

describe("services landing", () => {
  it("renders hero, booking CTAs prefilled per package and process in Spanish", () => {
    render(<ServicesLanding locale="es" />);

    expect(
      screen.getByRole("heading", { level: 1, name: "Servicios con alcance cerrado y precio conocido" }),
    ).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Reservar la auditoría/u })).toHaveAttribute(
      "href",
      "/es?paquete=auditoria#contacto",
    );
    expect(screen.getByRole("link", { name: /Reservar el design system/u })).toHaveAttribute(
      "href",
      "/es?paquete=design-system#contacto",
    );
    expect(screen.getByRole("link", { name: /Reservar la automatización/u })).toHaveAttribute(
      "href",
      "/es?paquete=ia-automatizacion#contacto",
    );
    expect(screen.getByRole("link", { name: /Reservar el sistema full stack/u })).toHaveAttribute(
      "href",
      "/es?paquete=full-stack#contacto",
    );
    expect(screen.getAllByRole("link", { name: /Ver detalle completo/u })).toHaveLength(4);
    expect(screen.getAllByRole("link", { name: "Reservas abiertas — reserva por correo" })).toHaveLength(4);
    expect(screen.getAllByRole("link", { name: "Reservar una llamada" })[0]).toHaveAttribute("href", "/es#contacto");
    expect(screen.getByRole("heading", { name: "De la reserva a la entrega" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Casos y proyectos/u })).toHaveAttribute("href", "/es/#proyectos");
    expect(screen.getByRole("link", { name: /Demos interactivas/u })).toHaveAttribute("href", "/es/demos");
    expect(screen.getByRole("heading", { name: "¿Qué paquete encaja con tu caso?" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Preguntas frecuentes sobre los paquetes" })).toBeInTheDocument();
    expect(screen.getByText("¿Los precios son cerrados o precios desde?")).toBeInTheDocument();
    expect(screen.getByText(/La auditoría frontend y UX es precio cerrado: 490 €/u)).toBeInTheDocument();
    expect(screen.getByText("¿Cuál es el siguiente paso tras reservar?")).toBeInTheDocument();
  });

  it("renders the English landing with localized booking links", () => {
    render(<ServicesLanding locale="en" />);

    expect(
      screen.getByRole("heading", { level: 1, name: "Services with a closed scope and a known price" }),
    ).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Book the audit/u })).toHaveAttribute(
      "href",
      "/en?paquete=auditoria#contacto",
    );
    expect(screen.getAllByRole("link", { name: "Book a call" })[0]).toHaveAttribute("href", "/en#contacto");
    expect(screen.getAllByRole("link", { name: "Bookings open — book by email" })).toHaveLength(4);
  });
});

describe("service package detail page", () => {
  for (const locale of ["es", "en"] as const) {
    it.each(servicePackages)(`opens the $id demo in the same tab (${locale})`, (servicePackage) => {
      render(<ServicePackageDetail locale={locale} servicePackage={servicePackage} />);
      const link = screen.getByRole("link", { name: locale === "es" ? "Ver demo" : "View demo" });
      expect(link).toHaveAttribute("href", `${servicePackageHref(locale, servicePackage)}/demo`);
      expect(link).not.toHaveAttribute("target", "_blank");
    });
  }

  it("shows scope, deliverables, process, timeline and expandable FAQ in Spanish", () => {
    const fullStack = servicePackages.find((candidate) => candidate.id === "full-stack")!;
    const { container } = render(<ServicePackageDetail locale="es" servicePackage={fullStack} />);

    expect(screen.getByRole("heading", { level: 1, name: "Sistema full stack" })).toBeInTheDocument();
    expect(screen.getByText(/^desde 4\.900\s€$/u)).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Alcance: qué incluye" })).toBeInTheDocument();
    expect(screen.getByText(/Backend: API con lógica de negocio/u)).toBeInTheDocument();
    expect(screen.getByText(/Base de datos: modelo de datos/u)).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "No incluido" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Entregables" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Proceso y plazos" })).toBeInTheDocument();
    expect(screen.getByText(/6–10 semanas según el alcance/u)).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Preguntas frecuentes" })).toBeInTheDocument();

    const faqItems = container.querySelectorAll("details");
    expect(faqItems.length).toBeGreaterThanOrEqual(4);
    expect(within(faqItems[0] as HTMLElement).getByText(/precio cerrado se confirma por escrito/u)).toBeInTheDocument();

    expect(screen.getAllByRole("link", { name: /Reservar el sistema full stack/u })[0]).toHaveAttribute(
      "href",
      "/es?paquete=full-stack#contacto",
    );
    expect(screen.getByRole("link", { name: /Auditoría frontend y UX/u })).toHaveAttribute(
      "href",
      "/es/servicios/auditoria-frontend-ux",
    );
  });

  it("renders the English detail with localized booking link", () => {
    render(<ServicePackageDetail locale="en" servicePackage={servicePackages[0]} />);

    expect(screen.getByRole("heading", { level: 1, name: "Frontend & UX audit" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Scope: what is included" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Frequently asked questions" })).toBeInTheDocument();
    expect(screen.getAllByRole("link", { name: /Book the audit/u })[0]).toHaveAttribute(
      "href",
      "/en?paquete=auditoria#contacto",
    );
  });
});

describe("services cta banner", () => {
  it("links blog readers to services and each package with descriptive anchors", () => {
    render(<ServicesCtaBanner locale="es" />);
    expect(screen.getByRole("link", { name: "Servicios y paquetes desde 490 €" })).toHaveAttribute(
      "href",
      "/es/servicios",
    );
    expect(screen.getByRole("link", { name: /Auditoría frontend y UX \(490/u })).toHaveAttribute(
      "href",
      "/es/servicios/auditoria-frontend-ux",
    );
    expect(screen.getByRole("link", { name: /Sistema full stack \(desde 4\.900/u })).toHaveAttribute(
      "href",
      "/es/servicios/sistema-full-stack",
    );
  });
});
