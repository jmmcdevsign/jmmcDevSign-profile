import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { CallBooking } from "@/app/[locale]/_components/call-booking";

describe("call booking picker", () => {
  it("offers weekday slots and an honest email request in Spanish", async () => {
    render(<CallBooking locale="es" />);
    expect(screen.getByRole("heading", { name: "Reserva una llamada de 15 minutos" })).toBeInTheDocument();
    expect(screen.getByText(/Te confirmo por correo/u)).toBeInTheDocument();
    const link = await screen.findByRole("link", { name: /Pedir esta franja por correo/u });
    expect(link.getAttribute("href")).toContain("mailto:hola@jmmcdevsign.com");
    expect(decodeURIComponent(link.getAttribute("href") ?? "")).toContain("Llamada de 15 min");
  });

  it("renders in English", () => {
    render(<CallBooking locale="en" />);
    expect(screen.getByRole("heading", { name: "Book a 15-minute call" })).toBeInTheDocument();
    expect(screen.getByText(/nothing is booked automatically/u)).toBeInTheDocument();
  });
});
