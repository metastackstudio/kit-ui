import { expect, test } from "@playwright/test";
import { gotoPage } from "./helpers.js";

test("independent saves guard immediately and keep a decorative tail", async ({ page }) => {
  await page.clock.install();
  await gotoPage(page, "pending-actions");
  const north = page.getByRole("button", { name: "Save North" });
  const south = page.getByRole("button", { name: "Save South" });
  await north.click();
  await expect(north).toHaveAttribute("aria-disabled", "true");
  await expect(south).toHaveAttribute("aria-disabled", "false");
  await expect(page.getByTestId("indicator-North")).toHaveCount(0);
  await page.clock.fastForward(150);
  await expect(page.getByTestId("indicator-North")).toHaveAttribute("aria-hidden", "true");
  await page.clock.fastForward(150);
  await expect(north).toHaveAttribute("aria-disabled", "false");
  await expect(page.locator('p[role="status"]')).toHaveText("North saved.");
  await expect(page.getByTestId("indicator-North")).toBeVisible();
  await page.clock.fastForward(150);
  await expect(page.getByTestId("indicator-North")).toHaveCount(0);
});
