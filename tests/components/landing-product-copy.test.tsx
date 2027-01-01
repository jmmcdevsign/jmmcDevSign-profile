import { render } from "@testing-library/react";
import { beforeAll, describe, expect, it, vi } from "vitest";
import { LocaleProvider } from "@/app/lib/locale-context";
import { LandingCases } from "@/app/[locale]/_components/landing-cases";
import { LandingCapabilities } from "@/app/[locale]/_components/landing-capabilities";

// Guards the current-product copy: Clinvetia runs without n8n/Google Calendar,
// WhatsApp Business is being activated (not 24/7), and unsourced figures stay out.
beforeAll(() => {
  vi.stubGlobal("IntersectionObserver", class {
    observe() {}
    unobserve() {}
    disconnect() {}
  });
});

describe("landing product copy", () => {
  it.each([
    ["es", "WhatsApp Business en activación", "jmmcdevsign.com", "Storybook 11"],
    ["en", "WhatsApp Business is being activated", "jmmcdevsign.com", "Storybook 11"],
  ] as const)("shows current Clinvetia facts in %s", (locale, whatsapp, site, storybook) => {
    const { container } = render(
      <LocaleProvider locale={locale}>
        <LandingCases />
        <LandingCapabilities />
      </LocaleProvider>,
    );
    const text = container.textContent ?? "";
    expect(text).toContain(whatsapp);
    expect(text).toContain(site);
    expect(text).toContain(storybook);
    expect(text).toContain("CLAUDE / MCP / AGENTES");
    expect(text).toContain("MCP / Skills");
    expect(text).not.toMatch(/n8n|Google Calendar|WhatsApp 24\/7|24\/7 WhatsApp|67%|Storybook 8|jmmcdevsign\.es/iu);
  });
});
