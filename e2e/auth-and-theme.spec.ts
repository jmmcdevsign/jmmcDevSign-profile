import { expect, test } from "@playwright/test";

import { localMailLink, requireLocalSite, waitForLocalMail } from "./helpers/local-mail";
import { createConfirmedLocalAccount, signInLocalAccount } from "./helpers/local-supabase";

test("a visitor can sign in by email, sign out and switch the theme", async ({ page, baseURL }, testInfo) => {
  requireLocalSite(baseURL);
  const account = await createConfirmedLocalAccount({ role: "editor" });
  try {
    await page.goto("/es/");
    await page.getByRole("button", { name: "Rechazar todo" }).click();
    const header = page.getByRole("banner");
    await header.getByRole("link", { name: "Acceder", exact: true }).click();
    await expect(page).toHaveURL(/\/es\/login$/);
    const dialog = page.getByRole("dialog", { name: "Acceso al sistema" });
    await expect(dialog).toBeVisible();
    const providers = dialog.getByRole("group", { name: "Continuar con una cuenta externa", exact: true });
    await expect(providers.getByRole("button")).toHaveCount(2);
    await expect(providers.getByRole("button", { name: "Continuar con Google", exact: true })).toBeVisible();
    await expect(providers.getByRole("button", { name: "Continuar con GitHub", exact: true })).toBeVisible();
    await dialog.getByLabel("Correo electrónico").fill(account.email);
    const password = dialog.getByLabel(/^Contraseña/);
    await expect(password).toHaveAttribute("type", "password");
    await dialog.getByRole("button", { name: "Mostrar contraseña" }).click();
    await expect(password).toHaveAttribute("type", "text");
    await dialog.getByRole("button", { name: "Ocultar contraseña" }).click();
    await password.fill(account.password);
    await dialog.getByRole("button", { name: "Iniciar sesión" }).click();
    await expect(dialog.getByText("SESIÓN ACTIVA", { exact: true })).toBeVisible();

    await dialog.getByRole("button", { name: "Cerrar sesión" }).click();
    await expect(dialog.getByRole("button", { name: "Iniciar sesión" })).toBeVisible();
    await dialog.getByRole("button", { name: "Cerrar autenticación" }).click();
    await expect(page).toHaveURL(/\/es\/?$/);

    const selectTheme = async (name: string) => {
      if (testInfo.project.name.includes("mobile")) {
        await header.getByRole("button", { name: /^Selector de tema/ }).click();
        await header.getByRole("menuitemradio", { name }).click();
      } else {
        await header.getByRole("button", { name }).click();
      }
    };
    await selectTheme("Usar tema claro");
    await expect(page.locator("html")).toHaveClass(/light/);
    await page.reload();
    await expect(page.locator("html")).toHaveClass(/light/);

    await selectTheme("Usar tema oscuro");
    await expect(page.locator("html")).toHaveClass(/dark/);
  } finally {
    await account.dispose();
  }
});

test("recovers an account from the email link and signs in with the new password", async ({ page, request, baseURL }) => {
  const site = requireLocalSite(baseURL);
  const account = await createConfirmedLocalAccount({ role: "editor" });
  try {
    await page.goto("/en/login");
    await page.getByRole("button", { name: "Forgot your password?" }).click();
    await page.getByLabel("Email address").fill(account.email);
    await page.getByRole("button", { name: "Send link" }).click();
    await expect(page.getByText("If an account exists for this email, you will receive a recovery link.")).toBeVisible();

    const mail = await waitForLocalMail(request, account.email, /Reset your password/);
    await page.goto(localMailLink(mail, "/en/auth/confirm", site).href);
    await expect(page.getByRole("heading", { name: "Choose a new password" })).toBeVisible();
    const password = `${account.password}-new`;
    await page.getByLabel(/^Password/).fill(password);
    await page.getByLabel("Confirm password").fill(password);
    await page.getByRole("button", { name: "Save password" }).click();
    await expect(page.getByText("Password updated.", { exact: true })).toBeVisible();

    await signInLocalAccount(page, { email: account.email, password });
  } finally {
    await account.dispose();
  }
});

test("the direct login route opens the authentication modal and returns to the previous page", async ({ page }) => {
  await page.goto("/es/");
  await page.goto("/es/login");

  await expect(page.getByRole("dialog", { name: "Acceso al sistema" })).toBeVisible();
  await page.getByRole("button", { name: "Cerrar autenticación" }).click();
  await expect(page).toHaveURL(/\/es\/?$/);
  await expect(page.locator('main [data-hero-element="eyebrow"]').first()).toHaveText("JMMC // FULLSTACK DEVELOPER & DESIGNER");
});

test("the authentication modal blurs the page behind its overlay", async ({ page }) => {
  await page.goto("/es/login");

  const backdropStyles = await page.locator("dialog.jmmc-overlay").evaluate((dialog) => {
    const styles = getComputedStyle(dialog, "::backdrop");
    return {
      backdropFilter: styles.backdropFilter,
      webkitBackdropFilter: styles.getPropertyValue("-webkit-backdrop-filter"),
    };
  });

  expect(backdropStyles.backdropFilter || backdropStyles.webkitBackdropFilter).toContain("blur");
});

test("keyboard users can switch to registration and reach its first field", async ({ page }) => {
  await page.goto("/es/login");
  const loginTab = page.getByRole("tab", { name: "ACCEDER" });
  const registerTab = page.getByRole("tab", { name: "CREAR CUENTA" });
  await loginTab.focus();
  await page.keyboard.press("ArrowRight");
  await expect(registerTab).toBeFocused();
  await expect(registerTab).toHaveAttribute("aria-selected", "true");
  await page.keyboard.press("Tab");
  await expect(page.getByRole("tabpanel")).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(page.getByLabel(/^Nombre completo/)).toBeFocused();
});

test("keeps registration compact with adjacent role choices", async ({ page }) => {
  await page.goto("/es/login");
  const dialog = page.getByRole("dialog", { name: "Acceso al sistema" });
  await dialog.getByRole("tab", { name: /CREAR CUENTA/ }).click();

  const metrics = await dialog.evaluate((element) => {
    const roleButtons = Array.from(element.querySelectorAll('fieldset label'));
    const boxes = roleButtons.map((button) => {
      const box = button.getBoundingClientRect();
      return { top: box.top, left: box.left, width: box.width };
    });

    return {
      height: element.getBoundingClientRect().height,
      viewportHeight: window.innerHeight,
      roleButtons: boxes,
    };
  });

  expect(metrics.height).toBeLessThanOrEqual(metrics.viewportHeight * 0.9 + 1);
  expect(metrics.roleButtons).toHaveLength(2);
  expect(Math.abs(metrics.roleButtons[0].top - metrics.roleButtons[1].top)).toBeLessThanOrEqual(1);
  expect(metrics.roleButtons[1].left).toBeGreaterThan(metrics.roleButtons[0].left + metrics.roleButtons[0].width);
});

test("registration modal scrolls with the wheel on a short laptop viewport", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name.includes("mobile"), "Laptop wheel scenario");
  await page.setViewportSize({ width: 1280, height: 600 });
  await page.goto("/es/");
  await page.locator('a[href="/es/login"]:visible').first().click();
  const dialog = page.getByRole("dialog", { name: "Acceso al sistema" });
  await dialog.getByRole("tab", { name: /CREAR CUENTA/ }).click();

  const scrollRegion = dialog.locator("[data-modal-scroll-region]");
  await expect(scrollRegion).toHaveAttribute("data-lenis-prevent", "");
  const before = await scrollRegion.evaluate((element) => ({
    clientHeight: element.clientHeight,
    scrollHeight: element.scrollHeight,
    scrollTop: element.scrollTop,
  }));
  expect(before.scrollHeight).toBeGreaterThan(before.clientHeight);

  const box = await scrollRegion.boundingBox();
  if (!box) throw new Error("Registration modal scroll region is not visible");
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.wheel(0, 900);

  await expect.poll(() => scrollRegion.evaluate((element) => element.scrollTop)).toBeGreaterThan(before.scrollTop);
  await expect(dialog.getByRole("button", { name: "Crear cuenta" })).toBeInViewport();
});

test("keeps the authentication modal content inside the viewport", async ({ page }, testInfo) => {
  await page.goto("/es/login");

  const expectedViewportWidth = testInfo.project.name.includes("mobile") ? 375 : 1440;
  expect(page.viewportSize()?.width).toBe(expectedViewportWidth);

  const bounds = await page.locator('[data-auth-modal-frame]:visible').first().evaluate((frame) => {
    const viewportWidth = document.documentElement.clientWidth;
    const frameBounds = frame.getBoundingClientRect();
    const overflowingDescendants = Array.from(frame.querySelectorAll<HTMLElement>("*"))
      .filter((element) => element.getBoundingClientRect().right > viewportWidth + 1)
      .map((element) => element.tagName);

    return {
      frameRight: frameBounds.right,
      overflowingDescendants,
      viewportWidth,
    };
  });

  expect(bounds.frameRight).toBeLessThanOrEqual(bounds.viewportWidth + 1);
  expect(bounds.overflowingDescendants).toEqual([]);
});
