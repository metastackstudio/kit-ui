import { expect, test } from "@playwright/test";
import { gotoPage } from "./helpers.js";

test("loading indicators stay visible and static with reduced motion", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce", forcedColors: "active" });
  await gotoPage(page, "spinner");
  const spinner = page.getByRole("status", { name: "Loading sessions" });
  await expect(spinner).toBeVisible();
  await expect(spinner).toHaveCSS("animation-name", "none");
  await expect(spinner).toHaveCSS("border-right-color", "rgba(0, 0, 0, 0)");

  await gotoPage(page, "button");
  await page.getByRole("switch", { name: "All busy" }).click();
  const button = page.getByRole("button", { name: "Refresh, refreshing…" }).first();
  const buttonSpinner = button.locator(".kit-spinner");
  await expect(buttonSpinner).toBeVisible();
  await expect(buttonSpinner).toHaveCSS("animation-name", "none");
  await expect(button.locator(".kit-button__busy")).toHaveAttribute("aria-hidden", "true");

  await gotoPage(page, "icon-button");
  await page.getByRole("button", { name: "Refresh example", exact: true }).click();
  const icon = page.getByRole("button", { name: "Refresh example, refreshing…" });
  const iconSpinner = icon.locator(".kit-icon-button__spinner");
  await expect(iconSpinner).toBeVisible();
  await expect(iconSpinner).toHaveCSS("animation-name", "none");
  await expect(iconSpinner).toHaveAttribute("aria-hidden", "true");
  await expect(iconSpinner).toHaveCSS("border-right-color", "rgba(0, 0, 0, 0)");
});

test("spinner follows a change in motion preference", async ({ page }) => {
  await gotoPage(page, "spinner");
  const spinner = page.getByRole("status", { name: "Loading sessions" });
  await expect(spinner).toHaveCSS("animation-name", "kit-spin");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(spinner).toHaveCSS("animation-name", "none");
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await expect(spinner).toHaveCSS("animation-name", "kit-spin");
});
