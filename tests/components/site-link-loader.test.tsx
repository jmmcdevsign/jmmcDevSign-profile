import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("next/link", () => ({
  default: ({ children, href, ...props }: React.AnchorHTMLAttributes<HTMLAnchorElement>) => (
    <a href={href} {...props}>{children}</a>
  ),
  useLinkStatus: () => ({ pending: false }),
}));

import SiteLink from "@/app/components/site-link";
import { LoadingState } from "@/app/components/ui/interface-state";
import { LocaleProvider } from "@/app/lib/locale-context";

afterEach(() => {
  vi.useRealTimers();
  document.getElementById("blog")?.remove();
});

describe("brand loader overlay", () => {
  it("always renders the loader with a full-screen overlay", () => {
    render(<LoadingState label="Cargando datos" />);
    const loader = screen.getByRole("status", { name: "Cargando datos" });
    expect(loader).toHaveAttribute("data-loader-overlay");
    expect(loader.className).toContain("fixed");
    expect(loader.className).toContain("inset-0");
    expect(loader.className).toContain("h-dvh");
    expect(loader.className).toContain("w-screen");
    expect(loader.className).toContain("backdrop-blur-md");
  });

  it("portals the overlay to body so transformed ancestors cannot shrink the blur", () => {
    render(
      <div style={{ backdropFilter: "blur(2px)", height: 120, transform: "translateX(10px)", width: 200 }}>
        <LoadingState label="Cargando dentro de una tarjeta" />
      </div>,
    );
    const loader = screen.getByRole("status", { name: "Cargando dentro de una tarjeta" });
    // Direct child of <body>: no ancestor can become its containing
    // block, so fixed inset-0 is the whole viewport, not the card.
    expect(loader.parentElement).toBe(document.body);
  });

  it("shows the overlay while scrolling to a menu section and removes it on arrival", () => {
    vi.useFakeTimers();
    window.history.replaceState(null, "", "/es/");
    window.matchMedia = vi.fn().mockReturnValue({ matches: false, addEventListener: vi.fn(), removeEventListener: vi.fn() });
    const section = document.createElement("section");
    section.id = "blog";
    let top = 1200;
    section.getBoundingClientRect = () => ({ top }) as DOMRect;
    document.body.appendChild(section);

    render(
      <LocaleProvider locale="es">
        <SiteLink href="/es/#blog">Publicaciones</SiteLink>
      </LocaleProvider>,
    );

    fireEvent.click(screen.getByRole("link", { name: "Publicaciones" }));
    expect(screen.getByRole("status", { name: "Yendo a la sección…" })).toHaveAttribute("data-loader-overlay");

    top = 0;
    act(() => { vi.advanceTimersByTime(150); });
    expect(screen.queryByRole("status", { name: "Yendo a la sección…" })).not.toBeInTheDocument();
  });
});
