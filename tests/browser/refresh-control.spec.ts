import { expect, test, type Locator, type Page } from "@playwright/test";
import { gotoPage, resolvedStyle } from "./helpers.js";

// Width reservation only exists under real layout: the box must measure the
// same across every variant while the visible text inside it does not.

async function widthOf(locator: Locator): Promise<number> {
  const box = await locator.boundingBox();
  if (box === null) throw new Error("element has no layout box");
  return box.width;
}

/** Width of the rendered glyphs, independent of the element box that may
 * be stretched or clipped around them. */
async function glyphWidthOf(locator: Locator): Promise<number> {
  return locator.evaluate((el) => {
    const range = document.createRange();
    range.selectNodeContents(el);
    return range.getBoundingClientRect().width;
  });
}

async function leftOf(locator: Locator): Promise<number> {
  const box = await locator.boundingBox();
  if (box === null) throw new Error("element has no layout box");
  return box.x;
}

function fixedWidthControl(page: Page) {
  const row = page.getByTestId("fixed-width-row");
  return {
    age: row.locator(".kit-refresh-control__age"),
    ageText: row.locator(".kit-refresh-control__age > .kit-refresh-control__text"),
    marker: page.getByTestId("fixed-width-marker"),
  };
}

test("onRefresh receives manual clicks and automatic ticks", async ({ page }) => {
  await page.clock.install({ time: new Date("2026-01-15T08:00:00Z") });
  await gotoPage(page, "refresh-control");
  await page.clock.pauseAt(new Date("2026-01-15T08:01:00Z"));
  const reason = page.getByTestId("refresh-reason");

  await page.getByRole("button", { name: "Refresh usage data", exact: true }).click();
  await expect(reason).toHaveText("manual");
  await page.clock.fastForward(800);
  await page.clock.fastForward(299_200);
  await expect(reason).toHaveText("auto");
});

test("manual refresh retains focus, guards repeats and reports success and failure", async ({
  page,
}) => {
  await page.clock.install();
  await gotoPage(page, "refresh-control");
  const button = page.locator(".kit-refresh-control__btn").first();
  const control = button.locator("..");
  const status = control.getByRole("status");
  const width = await widthOf(button);
  await button.focus();
  await button.press("Enter");
  await expect(button).toBeFocused();
  await expect(button).toHaveAttribute("aria-disabled", "true");
  await expect(button).not.toHaveAttribute("disabled");
  await expect(button).not.toHaveAttribute("aria-busy");
  await button.press("Enter");
  await expect(page.getByTestId("refresh-calls")).toHaveText("1");
  await page.clock.fastForward(150);
  await expect(button.locator(".kit-icon-button__spinner")).toBeVisible();
  expect(await widthOf(button)).toBe(width);
  await page.clock.fastForward(650);
  await expect(status).toHaveText("Refreshed, no changes");
  await expect(button).toBeFocused();
  await expect(button).not.toHaveAttribute("aria-disabled");
  await page.getByRole("button", { name: "Fail next refresh" }).click();
  await button.click();
  await page.clock.fastForward(800);
  await expect(status).toHaveText("Could not refresh. Try again.");
  await expect(button).toBeFocused();
});

test("a fast manual refresh keeps its revealed spinner for the dwell tail", async ({ page }) => {
  await page.clock.install({ time: new Date("2026-01-15T08:00:00Z") });
  await gotoPage(page, "refresh-control");
  await page.clock.pauseAt(new Date("2026-01-15T08:01:00Z"));
  const button = page.locator(".kit-refresh-control__btn").first();
  const control = button.locator("..");
  const status = control.getByRole("status");
  const spinner = button.locator(".kit-icon-button__spinner");
  await page.getByRole("button", { name: "Fast next refresh" }).click();
  await button.click();
  await expect(button).toHaveCSS("opacity", "1");
  await expect(button).toHaveCSS("cursor", "default");
  await page.clock.fastForward(150);
  await expect(spinner).toBeVisible();
  await expect(button).toHaveCSS("cursor", "progress");
  await expect(button).toHaveAccessibleName("Refresh usage data, refreshing…");
  await page.clock.fastForward(150);
  // The 300 ms request completes inside the 150–450 ms dwell window.
  await expect(status).toHaveText("Refreshed, no changes");
  await expect(control.locator(".kit-refresh-control__age")).toHaveCount(0);
  await expect(button).not.toHaveAttribute("aria-disabled");
  await expect(button).toHaveCSS("cursor", "pointer");
  await expect(button).toHaveAccessibleName("Refresh usage data");
  await expect(spinner).toBeVisible();
  await page.clock.fastForward(149);
  await expect(spinner).toBeVisible();
  await page.clock.fastForward(1);
  await expect(spinner).toHaveCount(0);
});

test("a fast failed refresh drops its revealed spinner immediately", async ({ page }) => {
  await page.clock.install({ time: new Date("2026-01-15T08:00:00Z") });
  await gotoPage(page, "refresh-control");
  await page.clock.pauseAt(new Date("2026-01-15T08:01:00Z"));
  const button = page.locator(".kit-refresh-control__btn").first();
  const control = button.locator("..");
  const status = control.getByRole("status");
  const spinner = button.locator(".kit-icon-button__spinner");
  await page.getByRole("button", { name: "Fail next refresh" }).click();
  await page.getByRole("button", { name: "Fast next refresh" }).click();
  await button.click();
  await page.clock.fastForward(150);
  await expect(spinner).toBeVisible();
  await page.clock.fastForward(150);
  await expect(status).toHaveText("Could not refresh. Try again.");
  await expect(control.locator(".kit-refresh-control__age")).toHaveCount(0);
  await expect(button).not.toHaveAttribute("aria-disabled");
  await expect(spinner).toHaveCount(0);
});

test("automatic refresh stays silent and reduced motion keeps the indicator static", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.clock.install();
  await gotoPage(page, "refresh-control");
  const button = page.locator(".kit-refresh-control__btn").first();
  const status = button.locator("..").getByRole("status");
  await page.clock.fastForward(300_000);
  await expect(page.getByTestId("refresh-reason")).toHaveText("auto");
  await expect(button).not.toHaveAttribute("aria-disabled");
  await expect(status).toBeEmpty();
  await page.clock.fastForward(800);
  await button.click();
  await page.clock.fastForward(150);
  await expect(button.locator(".kit-icon-button__spinner")).toHaveCSS("animation-name", "none");
});

test("age box keeps one width across the narrowest, widest, and overlong labels", async ({
  page,
}) => {
  await gotoPage(page, "refresh-control");
  const control = fixedWidthControl(page);

  await page.getByRole("button", { name: "Age: not updated" }).click();
  await expect(control.ageText).toHaveText("Not updated");
  const narrowBox = await widthOf(control.age);
  const narrowText = await glyphWidthOf(control.ageText);
  const markerAtNarrow = await leftOf(control.marker);

  await page.getByRole("button", { name: "Age: just now" }).click();
  await expect(control.ageText).toHaveText("Updated just now");
  const wideBox = await widthOf(control.age);
  const markerAtWide = await leftOf(control.marker);

  await page.getByRole("button", { name: "Age: 3m ago" }).click();
  await expect(control.ageText).toHaveText("Updated 3m ago");
  const midBox = await widthOf(control.age);

  await page.getByRole("button", { name: "Age: long status" }).click();
  await expect(control.ageText).toContainText("Processing activity");
  const overlongBox = await widthOf(control.age);
  const overlongText = await glyphWidthOf(control.ageText);
  const markerAtOverlong = await leftOf(control.marker);

  // The reservation is real: the narrowest label is visibly shorter than the
  // box it sits in, and the overlong label is clipped to the box.
  expect(narrowText).toBeLessThan(narrowBox);
  expect(overlongText).toBeGreaterThan(overlongBox);
  expect(await control.ageText.evaluate((el) => el.scrollWidth > el.clientWidth)).toBe(true);

  expect(wideBox).toBeCloseTo(narrowBox, 1);
  expect(midBox).toBeCloseTo(narrowBox, 1);
  expect(overlongBox).toBeCloseTo(narrowBox, 1);
  expect(markerAtWide).toBeCloseTo(markerAtNarrow, 1);
  expect(markerAtOverlong).toBeCloseTo(markerAtNarrow, 1);
});

test("changing the fixed-width age variant clears the prior refresh message", async ({ page }) => {
  await gotoPage(page, "refresh-control");
  const row = page.getByTestId("fixed-width-row");
  const control = row.locator(".kit-refresh-control");
  await row.getByRole("button", { name: "Refresh fixed-width demo" }).click();
  await expect(control.getByRole("status")).toHaveText("Refreshed, no changes");
  await expect(control.locator(".kit-refresh-control__age")).toHaveCount(0);
  await page.getByRole("button", { name: "Age: 3m ago" }).click();
  await expect(
    control.locator(".kit-refresh-control__age > .kit-refresh-control__text"),
  ).toHaveText("Updated 3m ago");
  await expect(control.getByRole("status")).toBeEmpty();
});

test("an automatic refresh clears a prior manual outcome", async ({ page }) => {
  await page.clock.install({ time: new Date("2026-01-15T08:00:00Z") });
  await gotoPage(page, "refresh-control");
  await page.clock.pauseAt(new Date("2026-01-15T08:01:00Z"));
  const button = page.locator(".kit-refresh-control__btn").first();
  const control = button.locator("..");
  await button.click();
  await page.clock.fastForward(800);
  await expect(control.getByRole("status")).toHaveText("Refreshed, no changes");
  await page.clock.fastForward(300_000 - 800);
  await page.clock.fastForward(800);
  await expect(control.getByRole("status")).toBeEmpty();
  await expect(
    control.locator(".kit-refresh-control__age > .kit-refresh-control__text"),
  ).toHaveText("Updated just now");
});

test("age label opens its tooltip on hover and keeps the reserved layout", async ({ page }) => {
  await gotoPage(page, "refresh-control");
  const row = page.getByTestId("tooltip-row");
  const label = row.locator(".kit-refresh-control__age");
  const marker = page.getByTestId("fixed-width-marker");
  const markerBefore = await leftOf(marker);

  await expect(page.getByRole("tooltip")).toHaveCount(0);
  await label.hover();
  const tooltip = page.getByRole("tooltip");
  await expect(tooltip).toBeVisible();
  await expect(tooltip).toContainText("Top sessions");
  await expect(tooltip).toContainText("2 s");
  expect(await leftOf(marker)).toBeCloseTo(markerBefore, 1);
  const ageTooltipY = (await tooltip.boundingBox())!.y;
  const ageTrigger = await row.locator(".kit-tooltip-trigger").boundingBox();

  await page.mouse.move(0, 0);
  await expect(page.getByRole("tooltip")).toHaveCount(0);

  await row.getByRole("button", { name: "Refresh with breakdown" }).click();
  const status = row.getByRole("status");
  await expect(status).toHaveText("Refreshed, no changes");
  await expect(row.locator(".kit-refresh-control__age")).toHaveCount(0);
  const statusTrigger = await row.locator(".kit-tooltip-trigger").boundingBox();
  expect(statusTrigger!.y).toBeCloseTo(ageTrigger!.y, 1);
  expect(statusTrigger!.height).toBeCloseTo(ageTrigger!.height, 1);
  await status.hover();
  await expect(tooltip).toBeVisible();
  await expect(tooltip).toContainText("Top sessions");
  expect((await tooltip.boundingBox())!.y).toBeCloseTo(ageTooltipY, 1);
  await page.mouse.move(0, 0);
  await expect(page.getByRole("tooltip")).toHaveCount(0);
});

test("the small size sets a quiet glyph tight against the status", async ({ page }) => {
  await gotoPage(page, "refresh-control");
  const control = page.getByTestId("refresh-control-sm").locator(".kit-refresh-control");
  const button = control.locator(".kit-refresh-control__btn");
  await expect(button).toHaveCSS("width", "24px");
  await expect(button.locator("svg")).toHaveAttribute("width", "12");
  await expect(control).toHaveCSS("column-gap", "2px");
  await expect(button).toHaveCSS("color", await resolvedStyle(page, "color", "var(--text-muted)"));
});
