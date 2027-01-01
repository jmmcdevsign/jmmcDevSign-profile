import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";

import BookingDemo from "@/app/[locale]/_components/service-demos/booking-demo";

const button = (name: string | RegExp) => screen.getByRole("button", { name });

describe("studio booking demo", () => {
  it("keeps the calendar, approval and income in sync when moving and cancelling a session", async () => {
    const user = userEvent.setup();
    render(<BookingDemo locale="es" />);
    expect(button(/^12:00/)).toBeDisabled();
    await user.click(button("Solicitar reserva"));
    expect(screen.getByText("Pendiente")).toBeVisible();
    await user.click(button("Administración"));
    expect(screen.getByText("120 €")).toBeVisible();
    await user.click(button("Aprobar"));
    expect(screen.getByText("180 €")).toBeVisible();
    await user.click(button("Cliente"));
    expect(screen.getByText("Confirmada")).toBeVisible();
    await user.click(button("Modificar"));
    expect(button("Guardar cambios")).toBeDisabled();
    await user.click(button(/^11:00/));
    await user.click(button("Guardar cambios"));
    expect(screen.getByText("Pendiente")).toBeVisible();
    expect(screen.getByText("11:00 – 12:00")).toBeVisible();
    await user.click(button("Cancelar reserva"));
    expect(button(/^10:00/)).toBeEnabled();
    expect(button(/^11:00/)).toBeEnabled();
    await user.click(button("Administración"));
    expect(screen.getByText("120 €")).toBeVisible();
    expect(screen.queryByText("Alex Vega")).not.toBeInTheDocument();
  });

  it("keeps a confirmed booking but prevents changes until another slot is available", async () => {
    const user = userEvent.setup();
    render(<BookingDemo locale="es" />);
    await user.selectOptions(screen.getByRole("combobox", { name: "Perfil" }), "Inés Vidal");
    await user.click(button("Administración"));
    await user.click(button("Horario"));
    for (const slot of screen.getAllByRole("button", { name: /Cerrar/ })) {
      await user.click(slot);
    }

    await user.click(button("Cliente"));
    expect(screen.getByRole("status")).toHaveTextContent("No hay otras horas libres");
    expect(screen.getByText("12:00 – 13:00")).toBeVisible();
    expect(screen.getByText("Confirmada")).toBeVisible();
    expect(button("Modificar")).toBeDisabled();
    expect(button("Cancelar reserva")).toBeEnabled();

    await user.click(button("Administración"));
    await user.click(button("Horario"));
    await user.click(button(/^11:00.*Abrir/));
    await user.click(button("Cliente"));
    expect(screen.getByRole("status")).not.toHaveTextContent("No hay otras horas libres");
    button("Modificar").focus();
    await user.keyboard("{Enter}");
    await user.tab();
    expect(button(/^11:00/)).toHaveFocus();
    await user.keyboard("{Enter}");
    await user.tab();
    expect(button("Guardar cambios")).toHaveFocus();
    await user.keyboard("{Enter}");
    expect(screen.getByText("11:00 – 12:00")).toBeVisible();
    await user.tab();
    expect(button("Modificar")).toHaveFocus();
  });

  it("applies admin permissions and prevents double bookings across client profiles", async () => {
    const user = userEvent.setup();
    render(<BookingDemo locale="en" />);
    await user.click(button("Administration"));
    const role = screen.getByRole("combobox", { name: "Role" });
    await user.selectOptions(role, "Read only");
    await user.click(button("Hours"));
    expect(button(/^10:00/)).toBeDisabled();
    await user.selectOptions(role, "Manager");
    expect(button(/^12:00/)).toBeDisabled();
    await user.click(button(/^10:00/));
    await user.click(button("Clients"));
    const profile = within(screen.getByRole("listitem", { name: "Alex Vega" }));
    await user.click(profile.getByRole("button", { name: "Suspend" }));
    await user.click(button("Client"));
    expect(button("Request booking")).toBeDisabled();
    await user.click(button("Administration"));
    await user.click(button("Clients"));
    await user.click(button("Enable"));
    await user.click(button("Client"));
    expect(button(/^10:00/)).toBeDisabled();
    await user.click(button(/^11:00/));
    await user.click(button("Request booking"));
    await user.selectOptions(screen.getByRole("combobox", { name: "Profile" }), "Inés Vidal");
    await user.click(button("Edit"));
    expect(button(/^11:00/)).toBeDisabled();
    expect(button(/^09:00/)).toBeEnabled();
  });
});
