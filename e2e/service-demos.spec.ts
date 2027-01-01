import { expect, test, type Page } from "@playwright/test";

const databaseOrigin = new URL(process.env.NEXT_PUBLIC_SUPABASE_URL ?? "http://127.0.0.1:54321").origin;

async function expectNoOverflow(page: Page) {
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
}

async function expectServiceMetadata(
  page: Page,
  locale: "es" | "en",
  paths: { es: string; en: string },
  title: string,
) {
  const origin = "https://www.jmmcdevsign.com";
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", origin + paths[locale]);
  await expect(page).toHaveTitle(title);
  for (const language of ["es", "en"] as const) {
    await expect(page.locator(`link[rel="alternate"][hreflang="${language}"]`))
      .toHaveAttribute("href", origin + paths[language]);
  }
}

const demos = [
  {
    id: "auditoria",
    es: "auditoria-frontend-ux",
    en: "frontend-ux-audit",
    name: { es: "Auditoría frontend y UX", en: "Frontend & UX audit" },
    englishPrice: "€490",
    book: "Book the audit",
    scope: "package-audit",
    firstControl: "Performance",
    async exercise(page: Page) {
      await page.getByRole("button", { name: /^Accesibilidad$/iu }).press("Enter");
      await expect(page.getByText("El horario pierde el foco", { exact: true })).toBeVisible();
      await expectNoOverflow(page);
      await page.getByRole("button", { name: /Reiniciar demo/iu }).click();
      await expect(page.getByText("La portada llega tarde", { exact: true })).toBeVisible();
    },
  },
  {
    id: "design-system",
    es: "design-system",
    en: "design-system",
    name: { es: "Design System", en: "Design system" },
    englishPrice: "from €2,900",
    book: "Book the design system",
    scope: "package-design-system",
    firstControl: "Orange",
    async exercise(page: Page) {
      const primary = page.getByRole("button", { name: /^Continuar$/iu });
      const initialColor = await primary.evaluate((button) => getComputedStyle(button).backgroundColor);
      await page.getByRole("button", { name: /^Azul$/iu }).click();
      await expect(page.getByRole("button", { name: /^Azul$/iu, pressed: true })).toBeVisible();
      await expect(primary).not.toHaveCSS("background-color", initialColor);
      await page.getByRole("button", { name: /Pantalla de reserva/iu }).click();
      await page.getByRole("button", { name: /11:00/u }).click();
      const review = page.getByRole("button", { name: /Revisar reserva/iu });
      await review.press("Enter");
      const summary = page.getByRole("dialog", { name: /Resumen de reserva/iu });
      await expect(summary).toContainText("11:00");
      await expectNoOverflow(page);
      await page.keyboard.press("Escape");
      await expect(summary).not.toBeVisible();
      await expect(review).toBeFocused();
      await page.getByRole("button", { name: /Reiniciar demo/iu }).click();
      await expect(page.getByRole("button", { name: /^Naranja$/iu, pressed: true })).toBeVisible();
      await expect(primary).toHaveCSS("background-color", initialColor);
    },
  },
  {
    id: "ia-automatizacion",
    es: "ia-automatizacion",
    en: "ai-automation",
    name: { es: "IA y automatización", en: "AI & automation" },
    englishPrice: "from €1,900",
    book: "Book the automation",
    scope: "package-ai-automation",
    firstControl: "Open slot",
    async exercise(page: Page) {
      await page.getByRole("button", { name: /Ejecutar flujo/iu }).click();
      const approve = page.getByRole("button", { name: /Aprobar respuesta/iu });
      await expect(approve).toBeEnabled();
      const confirmation = page.getByText("Reserva confirmada", { exact: true });
      await expect(confirmation).not.toBeVisible();
      await approve.click();
      await expect(confirmation).toBeVisible();
      await expectNoOverflow(page);
      await page.getByRole("button", { name: /Reiniciar demo/iu }).click();
      await expect(confirmation).not.toBeVisible();
      await expect(page.getByRole("button", { name: /Ejecutar flujo/iu })).toBeEnabled();
    },
  },
  {
    id: "full-stack",
    es: "sistema-full-stack",
    en: "full-stack-system",
    name: { es: "Sistema full stack", en: "Full-stack system" },
    englishPrice: "from €4,900",
    book: "Book the full-stack system",
    scope: "package-full-stack",
    firstControl: "Client",
    async exercise(page: Page) {
      const request = page.getByRole("button", { name: /Solicitar reserva/iu });
      await request.click();
      await expect(page.getByText("Pendiente", { exact: true })).toBeVisible();
      await page.getByRole("button", { name: /^Administración$/iu }).click();
      await expectNoOverflow(page);
      await page.getByRole("button", { name: /^Aprobar$/iu }).click();
      await page.getByRole("button", { name: /^Cliente$/iu }).click();
      await expect(page.getByText("Confirmada", { exact: true })).toBeVisible();
      await page.getByRole("button", { name: /Reiniciar demo/iu }).click();
      await expect(request).toBeEnabled();
    },
  },
];

for (const demo of demos) {
  const details = { es: `/es/servicios/${demo.es}`, en: `/en/services/${demo.en}` };
  const paths = { es: `${details.es}/demo`, en: `${details.en}/demo` };
  const englishDemoTitle = `Demo · ${demo.name.en} | JMMC DevSign`;

  test(`${demo.id} opens directly in English with the saved light theme and visible keyboard focus`, async ({ page }) => {
    await page.addInitScript(() => localStorage.setItem("jmmc-theme", "light"));
    const response = await page.goto(paths.en);
    expect(response?.status()).toBe(200);
    await page.getByRole("button", { name: /Reject all/iu }).click();
    await expect(page.locator("html")).toHaveClass(/\blight\b/);
    await expectServiceMetadata(page, "en", paths, englishDemoTitle);
    await expect(page.getByRole("main").getByText(/Simulated data/iu)).toBeVisible();

    const back = page.getByRole("link", { name: /Back to service/iu });
    const reset = page.getByRole("button", { name: /Reset demo/iu });
    await back.press("Tab");
    await expect(reset).toBeFocused();
    await expect(reset).not.toHaveCSS("outline-width", "0px");
    await page.keyboard.press("Tab");
    await expect(page.getByRole("button", { name: demo.firstControl, exact: true })).toBeFocused();
    await expectNoOverflow(page);
    await back.press("Enter");
    await expect(page).toHaveURL(details.en);
    await expectServiceMetadata(page, "en", details, `${demo.name.en} — ${demo.englishPrice} | Juanma Molins`);
    await expect(page.getByRole("link", { name: /^View demo$/iu })).toBeVisible();
  });

  test(`${demo.id} can be tried anonymously, reset and opened in English without database writes`, async ({ page }) => {
    const writes: string[] = [];
    page.on("request", (request) => {
      const url = new URL(request.url());
      if (url.origin === databaseOrigin && ["POST", "PUT", "PATCH", "DELETE"].includes(request.method())) {
        writes.push(`${request.method()} ${url.pathname}`);
      }
    });

    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto(details.es);
    await page.getByRole("button", { name: /Rechazar todo/iu }).click();
    const heading = page.getByRole("heading", { level: 1 });
    const serviceName = await heading.innerText();
    await page.getByRole("link", { name: /^Ver demo$/iu }).click();
    await expect(page).toHaveURL(paths.es);
    await expect(page.getByRole("banner")).toBeVisible();
    await expectServiceMetadata(page, "es", paths, `Demo · ${demo.name.es} | JMMC DevSign`);
    await expect(page.locator("html")).toHaveClass(/\bdark\b/);
    await expect(page.getByRole("main").getByText(/Datos simulados/iu)).toBeVisible();
    await expect(heading).toHaveText(serviceName, { useInnerText: true });
    await expect(page.getByRole("link", { name: /Volver al servicio/iu })).toHaveAttribute("href", details.es);
    await demo.exercise(page);
    await expectNoOverflow(page);

    const english = page.getByRole("link", { name: "English", exact: true });
    if (!(await english.isVisible())) await page.getByRole("button", { name: "Menú" }).click();
    await english.click();
    await expect(page).toHaveURL(paths.en);
    await expectServiceMetadata(page, "en", paths, englishDemoTitle);
    await expect(page.getByRole("button", { name: /Reset demo/iu })).toBeVisible();
    await expect(page.getByRole("link", { name: /Back to service/iu })).toHaveAttribute("href", details.en);
    const booking = page.getByRole("link", { name: demo.book });
    await expect(booking).toHaveAttribute("href", `/en?paquete=${demo.id}#contacto`);
    await booking.click();
    await expect(page).toHaveURL(`/en?paquete=${demo.id}#contacto`);
    const scope = page.getByRole("combobox", { name: /project scope/iu });
    await scope.scrollIntoViewIfNeeded();
    await expect(scope).toHaveValue(demo.scope);
    expect(writes).toEqual([]);
  });
}
