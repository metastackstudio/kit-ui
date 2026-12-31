import { expect, test } from "@playwright/test";
import { gotoPage } from "./helpers";

test("progress exposes matching visible and accessible values", async ({ page }) => {
  await gotoPage(page, "progress");
  const demo = page.locator('[data-demo="progress"]');
  const bar = demo.getByRole("progressbar", { name: "Import projects" });
  await expect(bar).toHaveAttribute("aria-valuemin", "0");
  await expect(bar).toHaveAttribute("aria-valuemax", "5");
  await expect(bar).toHaveAttribute("aria-valuenow", "3");
  await expect(bar).toHaveAttribute("aria-valuetext", "3 of 5 projects");
  await expect(demo.getByText("3 of 5 projects")).toBeVisible();
  await demo.getByRole("button", { name: "Update progress" }).click();
  await expect(bar).toHaveAttribute("aria-valuenow", "4");
  await expect(bar).toHaveAttribute("aria-valuetext", "4 of 5 projects");
  await expect(demo.getByText("4 of 5 projects")).toBeVisible();
  const unknown = demo.getByRole("progressbar", { name: "Preparing upload" });
  await expect(unknown).not.toHaveAttribute("aria-valuenow");
  await expect(unknown).not.toHaveAttribute("aria-valuetext");
  await expect(demo.getByRole("progressbar", { name: "Indexing" })).toHaveAttribute(
    "aria-valuetext",
    "65%",
  );
});
