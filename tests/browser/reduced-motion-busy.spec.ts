import { expect, test } from "@playwright/test";
import { gotoPage } from "./helpers.js";

test("loading indicators stay visible and static with reduced motion", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce", forcedColors: "active" });
  await gotoPage(page, "spinner");
  const spinner = page.getByRole("status", { name: "Loading sessions" });
  await expect(spinner).toBeVisible();
  await expect(spinner).toHaveCSS("animation-name", "none");
  const border = await spinner.evaluate((el) => {
    const styles = getComputedStyle(el);
    return { left: styles.borderLeftColor, right: styles.borderRightColor };
  });
  expect(border.right).toBe(border.left);

  await gotoPage(page, "button");
  await page.getByRole("switch", { name: "All busy" }).click();
  const button = page.getByRole("button", { name: "Refresh, refreshing…" }).first();
  await expect(button).toHaveAttribute("aria-disabled", "true");
  await expect(button.locator(".kit-button__busy")).toBeHidden();
  await expect(button.locator(".kit-button__label")).toHaveCSS("opacity", "1");
  await expect(button.locator(".kit-button__label")).toContainText("Refresh");
  await expect(button.locator(".kit-button__busy")).toHaveAttribute("aria-hidden", "true");

  await gotoPage(page, "icon-button");
  await page.getByRole("button", { name: "Refresh example", exact: true }).click();
  const icon = page.getByRole("button", { name: "Refresh example, refreshing…" });
  await expect(icon).toHaveAttribute("aria-disabled", "true");
  await expect(icon.locator(".kit-icon-button__spinner")).toBeHidden();
  await expect(icon.locator(".kit-icon-button__spinner")).toHaveAttribute("aria-hidden", "true");
  await expect(icon.locator(".kit-icon-button__icon")).toHaveCSS("visibility", "visible");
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
