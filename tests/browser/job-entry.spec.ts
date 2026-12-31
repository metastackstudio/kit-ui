import { expect, test } from "@playwright/test";
import { gotoPage } from "./helpers";

test("job entries keep state, reset progress and announce a bulk outcome once", async ({
  page,
}) => {
  await gotoPage(page, "job-entry");
  const demo = page.locator('[data-demo="job-entry"]');
  for (const state of [
    "Queued",
    "Running",
    "Succeeded",
    "Failed",
    "Cancelled",
    "Needs attention",
    "Outcome uncertain",
  ]) {
    await expect(demo.getByText(state, { exact: true }).first()).toBeVisible();
  }

  const entry = demo.getByRole("article", { name: "Quarterly report.pdf" });
  await expect(entry.getByText("Queued", { exact: true })).toBeVisible();
  await entry.getByRole("button", { name: "Cancel queued upload" }).click();
  await expect(entry.getByText("Cancelled", { exact: true })).toBeVisible();
  await demo.getByRole("button", { name: "Retry upload safely" }).click();
  await expect(entry.getByText("Running", { exact: true })).toBeVisible();
  await expect(page.locator("[data-dialog]")).toHaveCount(0);

  await demo.getByRole("button", { name: "Advance upload to 60%" }).click();
  await expect(entry.getByRole("progressbar")).toHaveAttribute("aria-valuenow", "60");
  await demo.getByRole("button", { name: "Navigate to another page" }).click();
  await expect(demo.locator("[data-page]")).toBeVisible();
  await expect(entry).toBeVisible();

  await entry.getByRole("button", { name: "Stop upload" }).click();
  await expect(demo.getByRole("group", { name: "Confirm stop upload" })).toContainText(
    "may lose progress",
  );
  await demo.getByRole("button", { name: "Confirm stop upload" }).click();
  await expect(entry.getByText("Outcome uncertain", { exact: true })).toBeVisible();
  await expect(entry).toContainText("check its status before retrying");
  await expect(demo.getByRole("button", { name: "Retry upload safely" })).toHaveCount(0);
  await demo.getByRole("button", { name: "Check upload status" }).click();
  await expect(demo.locator("[data-status-check]")).toContainText("no upload found");
  await demo.getByRole("button", { name: "Retry upload safely" }).click();
  await expect(entry.getByRole("progressbar")).toHaveAttribute("aria-valuenow", "0");
  await expect(entry.locator('[role="status"], [role="alert"]')).toHaveCount(0);

  await demo.getByRole("button", { name: "Run bulk upload (1 fails)" }).click();
  await expect(demo.locator('[role="status"]')).toContainText("1 failed: Beta");
  await expect(demo.locator("[data-summary]")).toHaveCount(1);
  await expect(demo.getByText("Beta remains selected. Draft retained.")).toBeVisible();
  await expect(demo.getByRole("article", { name: "Beta.pdf" })).toContainText("Failed");
});
