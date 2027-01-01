import { expect, test } from "@playwright/test";

test("missing pages and invalid service demos return 404 with local navigation", async ({ page }) => {
  for (const path of [
    "/404",
    "/es/no-existe",
    "/es/servicios/desconocido/demo",
    "/en/services/auditoria-frontend-ux/demo",
    "/en/servicios/design-system/demo",
  ]) {
    const english = path.startsWith("/en/");
    const home = english ? "/en" : "/es";
    const response = await page.goto(path);
    expect(response?.status(), path).toBe(404);
    await expect(page.locator("html")).toHaveClass(path === "/404" ? /\bdark\b/ : /\blight\b/);
    await expect(page.getByRole("heading", {
      level: 1,
      name: english ? "Page not found" : "Página no encontrada",
    })).toBeVisible();
    await expect(page.getByRole("main")).toHaveAttribute("lang", english ? "en" : "es");
    await expect(page.getByRole("link", { name: english ? "Back to home" : "Volver al inicio" }))
      .toHaveAttribute("href", home);
    await expect(page.getByRole("link", { name: english ? "Services" : "Servicios" }))
      .toHaveAttribute("href", english ? "/en/services" : "/es/servicios");
    await expect(page.getByRole("link", { name: "Demos" })).toHaveAttribute("href", `${home}/demos`);
    await expect(page.getByRole("link", { name: "Blog" })).toHaveAttribute("href", `${home}/blog`);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    if (path === "/404") await page.evaluate(() => localStorage.setItem("jmmc-theme", "light"));
  }
  await page.getByRole("button", { name: "Español" }).press("Enter");
  await expect(page.getByRole("link", { name: "Volver al inicio" })).toHaveAttribute("href", "/es");
  await page.getByRole("link", { name: "Demos" }).click();
  await expect(page).toHaveURL("/es/demos");
});
