import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";

import DesignDemo from "@/app/[locale]/_components/service-demos/design-demo";

describe("Lumen design system", () => {
  it("keeps local token choices when switching from components to the booking screen", async () => {
    const user = userEvent.setup();
    render(<DesignDemo locale="es" />);

    await user.click(screen.getByRole("button", { name: "Azul" }));
    expect(screen.getByText("#2450C7")).toBeVisible();
    await user.click(screen.getByRole("button", { name: "Oscuro" }));
    expect(screen.getByText("#96B9FF")).toBeVisible();

    await user.click(screen.getByRole("button", { name: "Pantalla de reserva" }));
    expect(screen.getByRole("button", { name: "Azul", pressed: true })).toBeVisible();
    expect(screen.getByRole("button", { name: "12:00" })).toBeDisabled();
    await user.click(screen.getByRole("button", { name: "11:00" }));
    await user.click(screen.getByRole("button", { name: "Revisar reserva" }));
    const dialog = screen.getByRole("dialog", { name: "Resumen de reserva" });
    expect(dialog).toHaveTextContent("18 de junio · 11:00 · 60 €");
    await user.click(within(dialog).getByRole("button", { name: "Confirmar" }));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(screen.getByRole("status")).toHaveTextContent("Reserva simulada confirmada · 11:00");
  });

  it("shows loading, disabled and recoverable error states in the English library", async () => {
    const user = userEvent.setup();
    render(<DesignDemo locale="en" />);
    const state = screen.getByRole("combobox", { name: "State" });
    await user.selectOptions(state, "loading");
    expect(screen.getByRole("button", { name: "Loading…" })).toBeDisabled();
    await user.selectOptions(state, "disabled");
    const project = screen.getByRole("textbox", { name: "Sample project" });
    expect(project).toBeDisabled();
    await user.selectOptions(state, "error");
    expect(project).toHaveAccessibleDescription("Enter a valid project name.");
    expect(screen.getByRole("button", { name: "Continue" })).toBeDisabled();

    await user.clear(project);
    await user.type(project, "Editorial");
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Continue" })).toBeEnabled();
  });
});
