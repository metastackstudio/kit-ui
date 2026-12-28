import { expect, test, type Page } from "@playwright/test";
import { gotoPage } from "./helpers.js";

// Representative components behave like their light-DOM demos inside an open
// shadow root: outside-dismiss sees the real event origin, focus tracking and
// restoration cross the shadow boundary, id lookups stay in the tree, and
// nested/Pierre shadow roots keep focus, plus the body portal gets document CSS.
declare global {
  interface Window {
    __shadowFixture?: { unmount: () => void };
  }
}

async function mountShadowScenarios(page: Page): Promise<void> {
  await gotoPage(page, "button");
  await page.evaluate(async () => {
    const { mountShadowScenarios } =
      await import("/tests/browser/fixtures/mount-shadow-scenarios.ts");
    window.__shadowFixture = mountShadowScenarios();
  });
  await page.evaluate(
    () =>
      new Promise<void>((resolve) =>
        requestAnimationFrame(() => requestAnimationFrame(() => resolve())),
      ),
  );
  const host = page.locator("#shadow-scenario-host");
  await expect(host).toBeVisible();
  await expect(page.getByTestId("open-modal")).toBeVisible();
}

test("menu: outside click, keyboard navigation, Escape and Tab leave", async ({ page }) => {
  await mountShadowScenarios(page);
  const trigger = page.getByRole("button", { name: "Shadow menu" });
  const menu = page.getByRole("menu", { name: "Shadow actions" });

  await trigger.click();
  await expect(menu).toBeVisible();
  await expect(page.getByRole("menuitem", { name: "Rename" })).toBeFocused();

  // A click inside the open menu must not count as outside (retargeted mousedown).
  await page.locator(".kit-menu__separator").click();
  await expect(menu).toBeVisible();
  // A real outside click inside the same shadow tree dismisses it.
  await page.getByTestId("outside-button").click();
  await expect(menu).toBeHidden();

  await trigger.click();
  await page.keyboard.press("ArrowDown");
  await expect(page.getByRole("menuitem", { name: "Delete" })).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(menu).toBeHidden();
  await expect(page.getByTestId("menu-result")).toHaveText("delete");
  await expect(trigger).toBeFocused();

  await trigger.click();
  await page.keyboard.press("Escape");
  await expect(menu).toBeHidden();
  await expect(trigger).toBeFocused();

  await trigger.click();
  await page.keyboard.press("Tab");
  await expect(menu).toBeHidden();
  await expect(page.getByTestId("after-menu-button")).toBeFocused();
});

test("select dropdown: pick, keyboard scroll, outside dismiss and focus restore", async ({
  page,
}) => {
  await mountShadowScenarios(page);
  const trigger = page.getByRole("combobox", { name: /Fruit|Option 0/ });
  await trigger.click();
  const list = page.getByRole("listbox");
  await expect(list).toBeVisible();
  await expect(trigger).toBeFocused();
  await expect(page.getByRole("option", { name: "Option 0" })).toHaveClass(/highlighted/);

  // Keys move the highlight; the option list scrolls the highlighted row into view.
  for (let i = 0; i < 16; i += 1) await page.keyboard.press("ArrowDown");
  await expect(page.getByRole("option", { name: "Option 16" })).toHaveClass(/highlighted/);
  await expect.poll(() => list.evaluate((el) => el.scrollTop)).toBeGreaterThan(0);
  await page.keyboard.press("Enter");
  await expect(list).toBeHidden();
  await expect(page.getByTestId("select-value")).toHaveText("v16");
  await expect(trigger).toBeFocused();

  await trigger.click();
  await expect(list).toBeVisible();
  await page.getByTestId("outside-button").click();
  await expect(list).toBeHidden();
});

test("typeahead: keyboard highlight scrolls and pick closes onto the trigger", async ({ page }) => {
  await mountShadowScenarios(page);
  const trigger = page.getByRole("button", { name: /Search options|Typeahead option 0/ });
  await trigger.click();
  const list = page.locator(".kit-typeahead__list");
  const body = page.locator(".kit-typeahead__body");
  await expect(list).toBeVisible();
  for (let i = 0; i < 20; i += 1) await page.keyboard.press("ArrowDown");
  await expect.poll(() => body.evaluate((el) => el.scrollTop)).toBeGreaterThan(0);
  const activeId = await page
    .getByRole("combobox", { name: "Search options" })
    .getAttribute("aria-activedescendant");
  const row = Number(activeId?.match(/-row-(\d+)$/)?.[1]);
  expect(row).toBeGreaterThan(10);
  await page.keyboard.press("Enter");
  await expect(list).toBeHidden();
  await expect(page.getByTestId("typeahead-value")).toHaveText(`ta-${row}`);
  await expect(trigger).toBeFocused();
});

test("filter dropdown: toggle, submenu focus and Escape peel, outside dismiss", async ({
  page,
}) => {
  await mountShadowScenarios(page);
  const trigger = page.getByRole("button", { name: "Shadow filters" });
  await trigger.click();
  const panel = page.locator(".kit-filter-dropdown__panel");
  await expect(panel).toBeVisible();

  const openRow = panel.getByRole("button", { name: /Open/ });
  await openRow.click();
  await expect(page.getByTestId("filter-result")).toHaveText("open");

  const folder = panel.getByRole("button", { name: /Folder/ });
  await folder.click();
  const flyout = page.getByRole("dialog", { name: "Folder" });
  await expect(flyout).toBeVisible();
  await expect(flyout.getByRole("button", { name: "Submenu action" })).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(flyout).toBeHidden();
  await expect(panel).toBeVisible();
  await expect(folder).toBeFocused();

  // A closeOnSelect item returns focus to the trigger in the same shadow root.
  await panel.getByRole("button", { name: /Quick/ }).click();
  await expect(panel).toBeHidden();
  await expect(page.getByTestId("filter-result")).toHaveText("quick");
  await expect(trigger).toBeFocused();

  await trigger.click();
  await expect(panel).toBeVisible();
  await page.getByTestId("outside-button").click();
  await expect(panel).toBeHidden();
});

test("modal focus trap: autofocus, Tab wrap, Escape and backdrop restore", async ({ page }) => {
  await mountShadowScenarios(page);
  const trigger = page.getByTestId("open-modal");
  await trigger.click();
  const dialog = page.getByRole("dialog", { name: "Shadow modal" });
  await expect(dialog).toBeVisible();
  const note = dialog.getByRole("textbox", { name: "Modal note" });
  await expect(note).toBeFocused();

  // Tab moves forward within the shadow-root surface, including wrapping.
  await page.keyboard.press("Tab");
  await expect(page.getByTestId("modal-first")).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(page.getByTestId("modal-last")).toBeFocused();
  for (let i = 0; i < 6; i += 1) {
    await page.keyboard.press("Tab");
    expect(
      await page.evaluate(() => {
        const host = document.getElementById("shadow-scenario-host");
        const active = document.activeElement;
        return active === host;
      }),
    ).toBe(true);
    await expect(dialog.locator(":focus")).toHaveCount(1);
  }
  await page.keyboard.press("Shift+Tab");
  await expect(dialog.locator(":focus")).toHaveCount(1);

  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
  await expect(trigger).toBeFocused();

  // Backdrop hit-testing resolves inside the shadow root.
  await trigger.click();
  await expect(dialog).toBeVisible();
  await page.mouse.click(4, 4);
  await expect(dialog).toBeHidden();
  await expect(trigger).toBeFocused();
});

test("escape stack: nested modal closes before its drawer and focus restores", async ({ page }) => {
  await mountShadowScenarios(page);
  const drawerTrigger = page.getByTestId("open-drawer");
  await drawerTrigger.click();
  const drawer = page.getByRole("dialog", { name: "Shadow drawer" });
  await expect(drawer).toBeVisible();

  const nestedTrigger = page.getByTestId("open-nested-modal");
  await nestedTrigger.click();
  const nested = page.getByRole("dialog", { name: "Nested modal" });
  await expect(nested).toBeVisible();
  await expect(page.getByTestId("nested-modal-inner")).toBeVisible();

  await page.keyboard.press("Escape");
  await expect(nested).toBeHidden();
  await expect(drawer).toBeVisible();
  await expect(nestedTrigger).toBeFocused();

  await page.keyboard.press("Escape");
  await expect(drawer).toBeHidden();
  await expect(drawerTrigger).toBeFocused();
});

test("tooltip: hover and focus show, Escape hides, aria-describedby stays in root", async ({
  page,
}) => {
  await mountShadowScenarios(page);
  const trigger = page.getByTestId("tooltip-trigger");
  await trigger.hover();
  await expect(page.getByRole("tooltip")).toBeVisible();
  await expect(page.getByRole("tooltip")).toHaveText("Shadow tooltip");
  await expect(trigger).toHaveAccessibleDescription("Shadow tooltip");
  await page.keyboard.press("Escape");
  await expect(page.getByRole("tooltip")).toBeHidden();

  await trigger.focus();
  await expect(page.getByRole("tooltip")).toBeVisible();
  await trigger.blur();
  await expect(page.getByRole("tooltip")).toBeHidden();
});

test("command palette: open, scroll highlighted option, run and restore focus", async ({
  page,
}) => {
  await mountShadowScenarios(page);
  const trigger = page.getByTestId("open-palette");
  await trigger.click();
  const palette = page.getByRole("dialog", { name: "Command palette" });
  await expect(palette).toBeVisible();
  await expect(palette.getByRole("combobox")).toBeFocused();

  for (let i = 0; i < 20; i += 1) await page.keyboard.press("ArrowDown");
  const list = palette.getByRole("listbox");
  await expect.poll(() => list.evaluate((el) => el.scrollTop)).toBeGreaterThan(0);
  await page.keyboard.press("Enter");
  await expect(palette).toBeHidden();
  await expect(page.getByTestId("palette-result")).toHaveText("Command 20");
  await expect(trigger).toBeFocused();

  await trigger.click();
  await expect(palette).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(palette).toBeHidden();
  await expect(trigger).toBeFocused();
});

test("date picker: drill-down keeps focus, Escape restores, picking commits", async ({ page }) => {
  await mountShadowScenarios(page);
  const trigger = page.getByRole("button", { name: /Shadow date/ });
  await trigger.click();
  const dialog = page.getByRole("dialog", { name: "Select date" });
  await expect(dialog).toBeVisible();
  const chooseMonth = dialog.getByRole("button", { name: /Choose month/ });
  await chooseMonth.focus();
  await page.keyboard.press("Enter");
  await expect(dialog.getByRole("button", { name: /Choose year/ })).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
  await expect(trigger).toBeFocused();

  await trigger.click();
  await dialog.locator(".kit-calendar__day:not(.outside)").filter({ hasText: /^20$/ }).click();
  await expect(dialog).toBeHidden();
  await expect(page.getByTestId("date-value")).toHaveText("2026-07-20");
  await expect(trigger).toBeFocused();
});

test("sidebar: shortcut does not fire from an input in the shadow root", async ({ page }) => {
  await mountShadowScenarios(page);
  const sidebar = page.locator(".kit-app-sidebar");
  await expect(sidebar).toHaveClass(/kit-app-sidebar--rail/);
  const input = page.getByLabel("Shadow text input");
  await input.focus();
  const mod = await page.evaluate(() =>
    navigator.platform.toLowerCase().includes("mac") ? "Meta+b" : "Control+b",
  );
  await page.keyboard.press(mod);
  await expect(sidebar).toHaveClass(/kit-app-sidebar--rail/);
  await expect(input).toBeFocused();
});

test("adaptive action grid: programmatic close returns focus to trigger", async ({ page }) => {
  await mountShadowScenarios(page);
  const gridTrigger = page.getByRole("button", { name: "Shadow grid actions" });
  await expect(gridTrigger).toBeVisible();
  await gridTrigger.click();
  const item = page.getByTestId("grid-item-one");
  await expect(item).toBeVisible();
  await item.focus();
  await page.getByTestId("grid-close-outside").click();
  await expect(gridTrigger).toBeFocused();
});

test("overlay scrollbars and list position work in a shadow root", async ({ page }) => {
  await mountShadowScenarios(page);
  const scrollBox = page.getByTestId("overlay-scroll");
  await scrollBox.hover();
  const thumb = scrollBox.locator('[data-kit-scrollbar="y"] .kit-scrollbar__thumb');
  await expect(scrollBox.locator('[data-kit-scrollbar="y"]')).toHaveAttribute(
    "data-visible",
    "true",
  );
  const box = (await thumb.boundingBox())!;
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.down();
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2 + 50, { steps: 5 });
  await page.mouse.up();
  await expect.poll(() => scrollBox.evaluate((el) => el.scrollTop)).toBeGreaterThan(0);

  const list = page.getByTestId("shadow-list");
  await list.evaluate((el) => {
    el.scrollTop = 160;
    el.dispatchEvent(new Event("scroll"));
  });
  await expect
    .poll(() =>
      page.evaluate(() => {
        const state = history.state as { listPositions?: Record<string, unknown> } | null;
        return state?.listPositions?.["shadow-list"] ?? null;
      }),
    )
    .not.toBeNull();
});

test("pierre diff: focused annotation survives a layout change in nested shadow roots", async ({
  page,
}) => {
  await mountShadowScenarios(page);
  const comment = page.getByRole("textbox", { name: "Shadow comment mine" });
  await expect(comment).toBeVisible();
  await comment.click();
  await comment.fill("still here");
  await page.getByTestId("pierre-toggle").click();
  await expect(comment).toBeFocused();
  await expect(comment).toHaveValue("still here");
});

test("image preview opens the body-portaled media viewer with the shadow gallery", async ({
  page,
}) => {
  await mountShadowScenarios(page);
  const first = page.getByRole("button", {
    name: /Open image in expanded view: Shadow preview one/,
  });
  await first.click();
  const viewer = page.getByRole("dialog", { name: /Shadow preview one/ });
  await expect(viewer).toBeVisible();
  await expect(page.locator(".kit-media-viewer__counter")).toHaveText("1 / 2");
  await expect(page.locator(".kit-media-viewer__img")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(viewer).toBeHidden();
  await expect(first).toBeFocused();
});
