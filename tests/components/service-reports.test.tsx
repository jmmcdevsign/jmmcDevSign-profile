import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";

import AuditDemo from "@/app/[locale]/_components/service-demos/audit-demo";
import AutomationDemo from "@/app/[locale]/_components/service-demos/automation-demo";

describe("Lumen audit", () => {
  it("shows a priority and a distinct impact for each finding", async () => {
    const user = userEvent.setup();
    render(<AuditDemo locale="en" />);
    const report = screen.getByRole("article");
    for (const [area, priority, impact] of [
      ["Performance", "High", "Visitors may leave before they see the studio"],
      ["Accessibility", "High", "Keyboard users may book the wrong slot"],
      ["User experience", "Medium", "Customers may abandon the booking"],
      ["Architecture", "Low", "The client and the studio may expect the same shoot at different times"],
    ]) {
      await user.click(screen.getByRole("button", { name: area }));
      expect(report).toHaveTextContent(`Priority · ${priority}`);
      expect(report).toHaveTextContent(`Impact · ${impact}`);
    }
  });

  it("pairs each finding with its own code sample and recommendation", async () => {
    const user = userEvent.setup();
    render(<AuditDemo locale="en" />);
    expect(screen.getByText(/fetchPriority/)).toBeVisible();

    for (const [area, title, code] of [
      ["Accessibility", "Focus disappears in the schedule", "button:focus-visible { outline: 2px solid }"],
      ["User experience", "The total appears too late", "total = hourlyRate * hours"],
      ["Architecture", "One booking, two times", "const slot = booking.slot"],
    ]) {
      const control = screen.getByRole("button", { name: area });
      await user.click(control);
      expect(control).toHaveAttribute("aria-pressed", "true");
      expect(screen.getByRole("heading", { name: title })).toBeVisible();
      expect(screen.getByText(code)).toBeVisible();
      expect(screen.queryByText(/fetchPriority/)).not.toBeInTheDocument();
    }
  });
});

describe("Lumen request processing", () => {
  it("reconnects the calendar without bypassing human review", async () => {
    const user = userEvent.setup();
    render(<AutomationDemo locale="es" />);
    await user.click(screen.getByRole("button", { name: "Fallo de agenda" }));
    await user.click(screen.getByRole("button", { name: "Ejecutar flujo" }));
    expect(screen.getByRole("status")).toHaveTextContent("Agenda sin conexión");
    expect(screen.queryByRole("button", { name: "Aprobar respuesta" })).not.toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Reconectar y reintentar" }));
    expect(screen.queryByText(/Agenda actualizada/)).not.toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Aprobar respuesta" }));
    expect(screen.getByText(/Agenda actualizada/)).toHaveTextContent("14:00");
    expect(screen.getByText(/Ahorro estimado/)).toHaveTextContent("5 min");
  });

  it("suggests an alternative without booking either slot, then clears the log on scenario change", async () => {
    const user = userEvent.setup();
    render(<AutomationDemo locale="en" />);
    await user.click(screen.getByRole("button", { name: "Busy slot" }));
    await user.click(screen.getByRole("button", { name: "Run workflow" }));
    expect(screen.getByText(/Would 13:00/)).toBeVisible();
    await user.click(screen.getByRole("button", { name: "Approve reply" }));
    expect(screen.getByText(/CRM/)).toHaveTextContent("no booking");
    expect(screen.queryByText(/Calendar updated/)).not.toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Open slot" }));
    expect(screen.queryByText(/CRM/)).not.toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Run workflow" }));
    expect(screen.getByRole("button", { name: "Approve reply" })).toHaveFocus();
    await user.tab();
    expect(screen.getByRole("button", { name: "Hand off to staff" })).toHaveFocus();
    await user.keyboard("{Enter}");
    expect(screen.getByRole("button", { name: "Try again" })).toHaveFocus();
    expect(screen.getByRole("status")).toHaveTextContent("In manual review");
    expect(screen.queryByText(/Calendar updated/)).not.toBeInTheDocument();
  });
});
