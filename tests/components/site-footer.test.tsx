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

import { SiteFooter } from "@/app/[locale]/_components/site-footer";
import { LocaleProvider } from "@/app/lib/locale-context";

describe("site footer", () => {
  it("mirrors the Clinvetia footer: brand, four link columns, bottom bar, orange hover", () => {
    render(
      <LocaleProvider locale="es">
        <SiteFooter />
      </LocaleProvider>,
    );

    expect(screen.getByRole("link", { name: "Inicio JMMC" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Servicios" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Contenido" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Contacto" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Legal" })).toBeInTheDocument();
    expect(screen.getByText(/Todos los derechos reservados/u)).toBeInTheDocument();

    const services = screen.getByRole("navigation", { name: "Servicios" });
    expect(within(services).getByRole("link", { name: "Servicios y paquetes desde 490 €" })).toHaveClass(
      "hover:text-accent",
    );
    expect(within(services).getByRole("link", { name: /Auditoría frontend y UX/u })).toHaveClass(
      "hover:text-accent",
    );

    const legal = screen.getByRole("navigation", { name: "Enlaces legales" });
    expect(within(legal).getByRole("link", { name: "Aviso legal" })).toHaveClass("hover:text-accent");
    expect(within(legal).getByRole("button", { name: /cookies/iu })).toHaveClass("hover:text-accent");

    const contact = screen.getByRole("navigation", { name: "Contacto" });
    expect(within(contact).getByRole("link", { name: "hola@jmmcdevsign.com" })).toHaveClass("hover:text-accent");
    expect(within(contact).getByRole("link", { name: "GitHub" })).toHaveAttribute(
      "href",
      "https://github.com/jmmcdevsign",
    );
  });
});
