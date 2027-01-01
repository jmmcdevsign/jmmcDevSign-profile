import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("next/link", () => ({
  default: ({ children, href, ...props }: React.AnchorHTMLAttributes<HTMLAnchorElement>) => (
    <a href={href} {...props}>
      {children}
    </a>
  ),
}));

import { CookieConsent, CookieSettingsButton } from "@/app/[locale]/_components/cookie-consent";
import { YouTubeFacade } from "@/app/[locale]/blog/markdown/youtube-facade";
import { LocaleProvider } from "@/app/lib/locale-context";
import { readCookieConsent } from "@/app/lib/cookie-consent";

function clearCookies() {
  for (const part of document.cookie.split(";")) {
    const name = part.trim().split("=")[0];
    if (name) document.cookie = `${name}=; Path=/; Max-Age=0`;
  }
}

describe("CookieConsent banner", () => {
  beforeEach(clearCookies);

  it("offers accept, reject and configure with equal prominence and stores rejection", async () => {
    const user = userEvent.setup();
    render(
      <LocaleProvider locale="es">
        <CookieConsent />
      </LocaleProvider>,
    );
    expect(await screen.findByRole("button", { name: "Aceptar todo" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Rechazar todo" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Configurar" })).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Rechazar todo" }));
    expect(screen.queryByRole("button", { name: "Aceptar todo" })).not.toBeInTheDocument();
    expect(readCookieConsent(document.cookie)?.categories).toEqual({
      necessary: true,
      analytics: false,
      marketing: false,
    });
  });

  it("blocks scroll with a centred modal on first visit and is closable when reopened", async () => {
    const user = userEvent.setup();
    render(
      <LocaleProvider locale="es">
        <CookieSettingsButton />
        <CookieConsent />
      </LocaleProvider>,
    );
    const dialog = await screen.findByRole("dialog");
    expect(dialog).toHaveAttribute("aria-modal", "true");
    expect(document.querySelector("[data-cookie-overlay]")).not.toBeNull();
    expect(document.body.style.overflow).toBe("hidden");
    await user.keyboard("{Escape}");
    expect(screen.getByRole("dialog")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Rechazar todo" }));
    expect(document.body.style.overflow).not.toBe("hidden");

    await user.click(screen.getByRole("button", { name: "Configurar cookies" }));
    const reopened = await screen.findByRole("dialog");
    expect(reopened).not.toHaveAttribute("aria-modal");
    expect(document.querySelector("[data-cookie-overlay]")).toBeNull();
    await user.click(screen.getByRole("button", { name: "Cerrar sin cambiar" }));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("configures categories (off by default) and reopens from the footer button", async () => {
    const user = userEvent.setup();
    render(
      <LocaleProvider locale="en">
        <CookieSettingsButton />
        <CookieConsent />
      </LocaleProvider>,
    );
    await user.click(await screen.findByRole("button", { name: "Configure" }));
    const analytics = screen.getByRole("checkbox", { name: "Analytics" });
    const marketing = screen.getByRole("checkbox", { name: "Marketing and external content" });
    expect(analytics).not.toBeChecked();
    expect(marketing).not.toBeChecked();
    await user.click(marketing);
    await user.click(screen.getByRole("button", { name: "Save selection" }));
    expect(readCookieConsent(document.cookie)?.categories.marketing).toBe(true);
    expect(readCookieConsent(document.cookie)?.categories.analytics).toBe(false);

    await user.click(screen.getByRole("button", { name: "Cookie settings" }));
    expect(await screen.findByRole("checkbox", { name: "Marketing and external content" })).toBeChecked();
    await user.click(screen.getByRole("button", { name: "Reject all" }));
    expect(readCookieConsent(document.cookie)?.categories.marketing).toBe(false);
  });
});

describe("YouTubeFacade", () => {
  beforeEach(clearCookies);

  it("loads no iframe until the visitor presses play", async () => {
    const user = userEvent.setup();
    render(
      <LocaleProvider locale="es">
        <YouTubeFacade videoId="abc123XYZ_-" />
      </LocaleProvider>,
    );
    expect(document.querySelector("iframe")).not.toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Reproducir vídeo" }));
    const iframe = document.querySelector("iframe");
    expect(iframe?.getAttribute("src")).toContain("https://www.youtube-nocookie.com/embed/abc123XYZ_-?");
    expect(iframe?.getAttribute("src")).toContain("autoplay=1");
    expect(iframe?.getAttribute("src")).toContain("controls=0");
    expect(screen.getAllByRole("button", { name: "Pausar vídeo" }).length).toBeGreaterThan(0);
    expect(screen.getByRole("slider", { name: "Progreso del vídeo" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Pantalla completa" })).toBeInTheDocument();
    expect(iframe?.getAttribute("allow")).toContain("fullscreen");
  });

  it("requests fullscreen on the player and falls back to custom fullscreen when unavailable", async () => {
    const user = userEvent.setup();
    const requestFullscreen = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(HTMLElement.prototype, "requestFullscreen", {
      configurable: true,
      value: requestFullscreen,
    });
    render(
      <LocaleProvider locale="es">
        <YouTubeFacade videoId="abc123XYZ_-" />
      </LocaleProvider>,
    );
    await user.click(screen.getByRole("button", { name: "Reproducir vídeo" }));
    await user.click(screen.getByRole("button", { name: "Pantalla completa" }));
    expect(requestFullscreen).toHaveBeenCalled();

    requestFullscreen.mockRejectedValue(new Error("denied"));
    const open = vi.spyOn(window, "open").mockImplementation(() => null);
    await user.click(screen.getByRole("button", { name: "Pantalla completa" }));
    expect(open).not.toHaveBeenCalled();
    expect(screen.getByRole("button", { name: "Salir de pantalla completa" })).toBeInTheDocument();
    // Tap on the screen toggles play/pause.
    await user.click(screen.getAllByRole("button", { name: "Pausar vídeo" })[0]);
    expect(screen.getAllByRole("button", { name: "Reproducir vídeo" }).length).toBeGreaterThan(0);
  });
});
