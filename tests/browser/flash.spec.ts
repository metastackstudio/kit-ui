import { expect, test } from "@playwright/test";
import { gotoPage } from "./helpers.js";

// Flash stack behavior: the store caps concurrent flashes at 5 (oldest
// trimmed) and each banner dismisses individually.

test("stack caps at 5 concurrent flashes and dismisses individually", async ({ page }) => {
  await gotoPage(page, "flash-banner");
  const showThree = page.getByRole("button", { name: "Show three flashes" });
  const banners = page.locator(".kit-flash-banner");

  await showThree.click();
  await expect(banners).toHaveCount(3);

  await showThree.click();
  // 6 shown in total — the cap trims to 5.
  await expect.poll(async () => banners.count()).toBeLessThanOrEqual(5);
  const afterCap = await banners.count();
  expect(afterCap).toBeGreaterThanOrEqual(4); // "Copied" (4s) may lapse mid-check

  const before = await banners.count();
  await page.locator(".kit-flash-banner__dismiss").first().click();
  await expect(banners).toHaveCount(before - 1);
});

test("an action runs once and dismisses its banner", async ({ page }) => {
  await gotoPage(page, "flash-banner");
  const count = page.getByTestId("flash-archived");
  const banner = page.locator(".kit-flash-banner", { hasText: "Archived" });

  await page.getByRole("button", { name: "Archive", exact: true }).click();
  await expect(count).toHaveText("Archived: 1");
  await expect(banner).toHaveCount(1);

  await banner.getByRole("button", { name: "Undo" }).click();
  await expect(count).toHaveText("Archived: 0");
  await expect(banner).toHaveCount(0);
});

test("a long action label wraps and keeps dismiss reachable on a phone", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 700 });
  await gotoPage(page, "flash-banner");
  const banner = page.locator(".kit-flash-banner", { hasText: "Archived" });

  await page.getByRole("button", { name: "Archive", exact: true }).click();
  // Stand in for a translated label: the demo's "Undo" is too short to
  // crowd the banner.
  await banner.getByRole("button", { name: "Undo" }).evaluate((el) => {
    el.textContent = "Restore the archived conversation to your inbox";
  });

  const stack = (await page.locator(".kit-flash-stack").boundingBox())!;
  const dismiss = (await banner.locator(".kit-flash-banner__dismiss").boundingBox())!;
  expect(dismiss.x + dismiss.width).toBeLessThanOrEqual(stack.x + stack.width);
  const text = (await banner.locator(".kit-flash-banner__text").boundingBox())!;
  expect(text.width).toBeGreaterThan(40);

  await banner.getByRole("button", { name: "Dismiss" }).click();
  await expect(banner).toHaveCount(0);
});

test("repeats update one mounted status and dismiss clears it", async ({ page }) => {
  await gotoPage(page, "flash-banner");
  const status = page.locator('.kit-sr-only[role="status"]');
  await expect(status).toBeEmpty();
  await status.evaluate((element) => {
    const state = window as Window & { flashNode?: Element; flashChanges?: string[] };
    state.flashNode = element;
    state.flashChanges = [];
    new MutationObserver(() => state.flashChanges!.push(element.textContent ?? "")).observe(
      element,
      { childList: true, characterData: true, subtree: true },
    );
  });
  const show = page.getByRole("button", { name: "Show flash", exact: true });
  await show.click();
  await expect(status).toHaveText("Hello from kit-ui!");
  await status.evaluate(() => {
    (window as Window & { flashChanges?: string[] }).flashChanges = [];
  });
  await show.click();
  await expect
    .poll(() => page.evaluate(() => (window as Window & { flashChanges?: string[] }).flashChanges))
    .toEqual(["", "Hello from kit-ui!"]);
  expect(
    await status.evaluate(
      (element) => element === (window as Window & { flashNode?: Element }).flashNode,
    ),
  ).toBe(true);
  await page.locator(".kit-flash-banner").last().getByRole("button", { name: "Dismiss" }).click();
  await expect(status).toBeEmpty();
  await expect(page.locator('.kit-flash-banner[role="status"]')).toHaveCount(0);
});

test("manual flash and durable outcome persist independently", async ({ page }) => {
  await gotoPage(page, "flash-banner");
  await page.getByRole("button", { name: "Show persistent flash" }).click();
  await page.getByRole("button", { name: "Show durable outcome" }).click();
  const flash = page.locator(".kit-flash-banner", { hasText: "View updated" });
  const outcome = page.locator('.kit-live-outcome[role="status"]');
  await expect(outcome).toHaveText("Changes saved.");
  await page.waitForTimeout(4200);
  await expect(flash).toBeVisible();
  await expect(flash.locator(".kit-flash-banner__progress")).toHaveCount(0);
  await flash.getByRole("button", { name: "Dismiss" }).click();
  await expect(outcome).toHaveText("Changes saved.");
  await page.getByRole("button", { name: "Clear durable outcome" }).click();
  await expect(outcome).toBeEmpty();
});

test("reduced motion freezes countdown", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await gotoPage(page, "flash-banner");
  await page.getByRole("button", { name: "Show flash", exact: true }).click();
  const progress = page.locator(".kit-flash-banner__progress");
  await expect(progress).toHaveCSS("animation-name", "none");
  await expect(progress).toHaveCSS("transform", "matrix(1, 0, 0, 1, 0, 0)");
});

test("a flash can defer announcement to another owner", async ({ page }) => {
  await gotoPage(page, "flash-banner");
  await page.getByRole("button", { name: "Show silent flash" }).click();
  await expect(page.locator(".kit-flash-banner", { hasText: "Already announced" })).toBeVisible();
  await expect(page.locator('.kit-sr-only[role="status"]')).toBeEmpty();
});

test("a silent flash leaves pending and existing announcements intact", async ({ page }) => {
  await gotoPage(page, "flash-banner");
  const status = page.locator('.kit-sr-only[role="status"]');
  const silent = page.getByRole("button", { name: "Show silent flash" });

  // Same update: the normal flash's announcement is still pending its tick().
  await page.evaluate(() => {
    const show = (label: string) =>
      [...document.querySelectorAll("button")].find(
        (button) => button.textContent?.trim() === label,
      )!;
    show("Show flash").click();
    show("Show silent flash").click();
  });
  await expect(page.locator(".kit-flash-banner", { hasText: "Already announced" })).toBeVisible();
  await expect(status).toHaveText("Hello from kit-ui!");

  // While a normal flash is already announced.
  await page.getByRole("button", { name: "Show flash", exact: true }).click();
  await expect(status).toHaveText("Hello from kit-ui!");
  await silent.click();
  await expect(status).toHaveText("Hello from kit-ui!");
});
