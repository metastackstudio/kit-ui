import { expect, test } from "@playwright/test";
import { gotoPage } from "./helpers.js";

test("aria-disabled buttons stay focusable and suppress activation", async ({ page }) => {
  await gotoPage(page, "icon-button");

  const action = page.getByRole("button", { name: "Unavailable action" });
  await expect.soft(action).toHaveAttribute("aria-disabled", "true");
  await action.focus();
  await expect(action).toBeFocused();
  await action.press("Enter");
  await expect(page.getByTestId("activation-count")).toHaveText("0");
});

test("an outlined icon button is a 28px square with a 1px edge", async ({ page }) => {
  await gotoPage(page, "icon-button");
  const start = page.getByRole("button", { name: "Start", exact: true });
  const box = await start.boundingBox();
  expect([box!.width, box!.height]).toEqual([28, 28]);
  await expect(start).toHaveCSS("border-style", "solid");
  await expect(start).toHaveCSS("border-width", "1px");
});

test("busy action preserves focus and geometry and consumes activation", async ({ page }) => {
  await gotoPage(page, "icon-button");
  const action = page.getByTestId("busy-row").getByRole("button");
  const before = await action.boundingBox();
  await action.focus();
  await action.press("Enter");
  await expect(action).toBeFocused();
  await expect(action).toHaveAccessibleName("Refresh example, refreshing…");
  await expect(action).toHaveAttribute("aria-disabled", "true");
  await expect(action).not.toHaveAttribute("aria-busy");
  expect(await action.boundingBox()).toEqual(before);
  const spinner = action.locator(".kit-icon-button__spinner");
  await expect(spinner).toHaveAttribute("aria-hidden", "true");
  await action.press("Enter");
  await action.press("Space");
  await action.click({ force: true });
  await expect(page.getByTestId("busy-count")).toHaveText("1");
  // The initial activation bubbles; the busy activations must not.
  await expect(page.getByTestId("row-count")).toHaveText("1");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(spinner).toBeHidden();
  await expect(action.locator(".kit-icon-button__icon")).toHaveCSS("visibility", "visible");
});

test("the busy demo finishes after its chosen duration", async ({ page }) => {
  await gotoPage(page, "icon-button");
  await page.getByRole("combobox", { name: "Refresh duration: Unlimited" }).click();
  await page.getByRole("option", { name: "1000ms", exact: true }).click();
  await expect(page.getByRole("button", { name: "Finish refresh" })).toHaveCount(0);

  const action = page.getByTestId("busy-row").getByRole("button");
  await action.focus();
  await action.press("Enter");
  await expect(action).toHaveAccessibleName("Refresh example, refreshing…");
  await expect(action).toHaveAccessibleName("Refresh example", { timeout: 3_000 });
  await expect(action).toBeFocused();
  await expect(action).not.toHaveAttribute("aria-disabled", "true");
});
