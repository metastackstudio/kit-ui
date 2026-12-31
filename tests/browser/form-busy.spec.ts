import { expect, test } from "@playwright/test";
import { gotoPage } from "./helpers.js";

test("form save guards controls, keeps the draft and unlocks after failure", async ({ page }) => {
  await gotoPage(page, "text-input");
  const form = page
    .locator("form")
    .filter({ has: page.getByRole("button", { name: "Save form" }) });
  const name = form.getByRole("textbox", { name: "Form name" });
  const choice = form.getByRole("combobox", { name: /Form choice/ });
  await name.focus();
  await form.evaluate((element: HTMLFormElement) => element.requestSubmit());
  await expect(name).toBeFocused();
  await expect(name).toHaveAttribute("readonly", "");
  await expect(name).toHaveValue("North");
  await expect(form.getByRole("searchbox", { name: "Form search" })).toHaveAttribute(
    "readonly",
    "",
  );
  await expect(form.getByRole("spinbutton", { name: "Form number" })).toHaveAttribute(
    "readonly",
    "",
  );
  await expect(form.getByRole("textbox", { name: "Form description" })).toHaveAttribute(
    "readonly",
    "",
  );
  const hex = form.getByRole("textbox", { name: "Hex color" });
  await expect(hex).toHaveAttribute("readonly", "");
  await form.getByRole("button", { name: "Red" }).click({ force: true });
  await expect(hex).toHaveValue("#336699");
  const date = form.getByRole("button", { name: /^Form date:/ });
  await expect(date).toHaveAttribute("aria-disabled", "true");
  await date.click({ force: true });
  await expect(form.getByRole("dialog", { name: "Select date" })).toHaveCount(0);
  await expect(choice).toHaveAttribute("aria-disabled", "true");
  await expect(choice).toHaveCSS("opacity", "1");
  await expect(form.locator(".kit-date-picker__trigger")).toHaveCSS("opacity", "1");
  await expect(form.locator(".kit-date-range-picker__trigger")).toHaveCSS("opacity", "1");
  if (process.env["KIT_UI_SCREENSHOT_DIR"]) {
    await form.screenshot({ path: `${process.env["KIT_UI_SCREENSHOT_DIR"]}/form-saving.png` });
  }
  await expect(choice).not.toHaveAttribute("disabled", "");
  await choice.focus();
  await page.keyboard.press("Enter");
  await expect(form.getByRole("listbox")).toHaveCount(0);
  await expect(form.locator("[aria-busy]")).toHaveCount(0);
  await expect(form.getByRole("status")).toContainText("Could not save");
  await expect(choice).toBeFocused();
  await expect(name).not.toHaveAttribute("readonly", "");
  await choice.click();
  await expect(form.getByRole("listbox")).toBeVisible();
  await expect(name).toHaveValue("North");
});

test("an open date range panel cannot change the selection during a save", async ({ page }) => {
  await gotoPage(page, "text-input");
  const form = page
    .locator("form")
    .filter({ has: page.getByRole("button", { name: "Save form" }) });
  const trigger = form.locator(".kit-date-range-picker__trigger");
  const original = await trigger.innerText();
  await trigger.click();
  const panel = form.getByRole("dialog", { name: "Select date range" });
  await expect(panel).toBeVisible();
  await form.evaluate((element: HTMLFormElement) => element.requestSubmit());
  await expect(trigger).toHaveAttribute("aria-disabled", "true");
  await panel.getByRole("button", { name: "30d" }).click({ force: true });
  await expect(trigger).toHaveText(original);
  await expect(form.getByRole("status")).toContainText("Could not save");
  await panel.getByRole("button", { name: "30d" }).click();
  await expect(trigger).not.toHaveText(original);
});
