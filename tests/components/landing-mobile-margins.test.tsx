import { render } from "@testing-library/react";
import { beforeAll, describe, expect, it, vi } from "vitest";
import { LocaleProvider } from "@/app/lib/locale-context";
import { LandingCases } from "@/app/[locale]/_components/landing-cases";
import { LandingProjects } from "@/app/[locale]/_components/landing-projects";

// Regression: bare `grid` creates an implicit auto track sized to min-content,
// so on mobile the projects section grew past the container margins
// (410px inside a 358px container at 390px viewport). Every section grid
// must declare a minmax(0, 1fr) base column via grid-cols-1 and cards must
// be allowed to shrink with min-w-0.
beforeAll(() => {
  vi.stubGlobal("IntersectionObserver", class {
    observe() {}
    unobserve() {}
    disconnect() {}
  });
  vi.stubGlobal("matchMedia", (query: string) => ({
    matches: true,
    media: query,
    addEventListener() {},
    removeEventListener() {},
  }));
});

describe("landing mobile margins", () => {
  it("projects grid declares a shrinkable base column and cards can shrink", () => {
    const { container } = render(
      <LocaleProvider locale="es">
        <LandingProjects
          projects={[
            {
              description: "Descripción",
              name: "Banco Santander",
              stack: ["Angular"],
              url: "https://example.com",
            },
          ]}
        />
      </LocaleProvider>,
    );
    const grid = container.firstElementChild;
    expect(grid?.className).toContain("grid-cols-1");
    // Safari can still size grid items to min-content: the grid and every
    // card must also be explicitly capped at the container width.
    expect(grid?.className).toContain("max-w-full");
    expect(grid?.className).toContain("min-w-0");
    const card = container.querySelector("[data-project-card]");
    expect(card?.className).toContain("min-w-0");
    expect(card?.className).toContain("max-w-full");
    expect(card?.className).toContain("w-full");
  });

  it("cases grids declare shrinkable base columns", () => {
    const { container } = render(
      <LocaleProvider locale="es">
        <LandingCases />
      </LocaleProvider>,
    );
    const grids = Array.from(container.querySelectorAll(".grid"));
    expect(grids.length).toBeGreaterThan(0);
    for (const grid of grids) {
      expect(grid.className).toMatch(/(^|\s)grid-cols-1(\s|$)/);
    }
  });
});
