import { expect, test } from "@playwright/test";
import { gotoPage } from "./helpers.js";

test("persistent regions update and repeat without moving focus", async ({ page }) => {
  await gotoPage(page, "live-outcome-host");
  const status = page.locator(".kit-live-outcome[role=status]");
  const alert = page.locator(".kit-live-outcome[role=alert]");
  await expect(status).toBeEmpty();
  await expect(alert).toBeEmpty();
  await status.evaluate((element) => {
    (window as Window & { originalStatus?: Element }).originalStatus = element;
  });
  const save = page.getByRole("button", { name: "Save changes" });
  await save.click();
  await expect(status).toHaveText("Changes saved.");
  await expect(save).toBeFocused();
  await status.evaluate((element) => {
    const changes: string[] = [];
    (window as Window & { outcomeChanges?: string[] }).outcomeChanges = changes;
    new MutationObserver(() => changes.push(element.textContent ?? "")).observe(element, {
      childList: true,
      characterData: true,
      subtree: true,
    });
  });
  await save.click();
  await expect
    .poll(() =>
      page.evaluate(() => (window as Window & { outcomeChanges?: string[] }).outcomeChanges),
    )
    .toEqual(["", "Changes saved."]);
  expect(
    await status.evaluate(
      (element) => element === (window as Window & { originalStatus?: Element }).originalStatus,
    ),
  ).toBe(true);
  await expect(save).toBeFocused();
  await page.getByRole("button", { name: "Show error" }).click();
  await expect(alert).toHaveText("Save failed. Try again.");
  await page.getByRole("button", { name: "Clear results" }).click();
  await expect(status).toBeEmpty();
  await expect(alert).toBeEmpty();
});
