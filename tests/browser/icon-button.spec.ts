import { expect, test, type Page } from "@playwright/test";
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
  await expect(spinner).toHaveCSS("animation-name", "none");
});

async function mountBusyFixture(page: Page) {
  await gotoPage(page, "icon-button");
  await page.evaluate(async () => {
    const [{ mountReactive }, { default: Fixture }] = await Promise.all([
      import("/tests/browser/fixtures/mount-reactive.svelte.ts"),
      import("/tests/browser/fixtures/IconButtonBusy.svelte"),
    ]);
    const host = document.createElement("div");
    document.querySelector(".content__heading")!.after(host);
    mountReactive(Fixture, host, {});
  });
}

test("ignores held-key repeats and IME-composing keys before activation", async ({ page }) => {
  await mountBusyFixture(page);
  const action = page.getByRole("button", { name: "Available icon action" });
  const available = page.getByTestId("icon-available");
  await action.focus();

  await page.keyboard.down("Enter");
  await page.keyboard.down("Enter");
  await page.keyboard.up("Enter");
  await expect(available).toHaveText("1");

  await page.keyboard.down(" ");
  await page.keyboard.down(" ");
  await page.keyboard.up(" ");
  await expect(available).toHaveText("2");

  for (const signal of ["isComposing", "keyCode229"] as const) {
    const prevented = await page.evaluate((signal) => {
      const target = document.activeElement;
      if (!target) throw new Error("nothing has focus");
      const event = new KeyboardEvent("keydown", {
        key: "Enter",
        bubbles: true,
        cancelable: true,
        composed: true,
        isComposing: signal === "isComposing",
      });
      if (signal === "keyCode229") Object.defineProperty(event, "keyCode", { value: 229 });
      target.dispatchEvent(event);
      return event.defaultPrevented;
    }, signal);
    expect(prevented, signal).toBe(true);
  }
  await expect(available).toHaveText("2");
});

test("busy takes precedence over disabled and consumes row activation", async ({ page }) => {
  await mountBusyFixture(page);
  const action = page.getByRole("button", { name: "Disabled busy action, working…" });
  await expect(action).toHaveAttribute("aria-disabled", "true");
  await expect(action).not.toHaveAttribute("disabled");
  await action.focus();
  await expect(action).toBeFocused();
  await action.click({ force: true });
  await action.press("Enter");
  await action.press("Space");
  await expect(page.getByTestId("icon-busy-disabled")).toHaveText("0");
  await expect(page.getByTestId("icon-row-clicks")).toHaveText("0");
  await expect(page.getByTestId("icon-row-keys")).toHaveText("0");
  await expect(action).toBeFocused();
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
