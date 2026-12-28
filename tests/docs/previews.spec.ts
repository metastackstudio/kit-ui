import { expect, test, type Page } from "@playwright/test";

// Docs preview suite against the production docs build (dist/docs served by
// scripts/serve-docs-tests.ts). SSR/DSD markup is present before JS; client
// boot replaces it with fresh mounted Svelte instances on visibility.

const previewHost = (page: Page) => page.locator(".kit-preview-host").first();

async function gotoDocs(page: Page, path: string): Promise<void> {
  await page.goto(path, { waitUntil: "domcontentloaded" });
}

async function waitForMounted(page: Page): Promise<void> {
  await previewHost(page).scrollIntoViewIfNeeded();
  await expect(previewHost(page)).toHaveAttribute("data-kit-preview-mounted", "true", {
    timeout: 10_000,
  });
}

test("SSR previews are styled and visible with JavaScript disabled", async ({
  browser,
  baseURL,
}) => {
  const context = await browser.newContext({
    javaScriptEnabled: false,
    viewport: { width: 1280, height: 800 },
  });
  const page = await context.newPage();
  await page.goto(`${baseURL}/docs/components/button/`);
  const host = previewHost(page);
  await expect(host).toHaveCount(1);
  const save = host.locator(".kit-button").filter({ hasText: "Save" });
  await expect(save).toBeVisible();
  expect(await save.evaluate((el) => getComputedStyle(el).fontSize)).toBe("13px");
  expect(Math.round((await save.boundingBox())!.height)).toBe(28);
  expect(await save.evaluate((el) => getComputedStyle(el).backgroundColor)).not.toBe(
    "rgba(0, 0, 0, 0)",
  );
  await context.close();
});

test("previews mount fresh in shadow roots and interactive previews work", async ({
  page,
  baseURL,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (message) => {
    if (message.type() !== "error") return;
    const source = message.location().url;
    if (source.includes("api.github.com")) return;
    if (/^https?:\/\//.test(source) && baseURL && !source.startsWith(baseURL)) return;
    if (message.text().includes("api.github.com")) return;
    errors.push(`${source}: ${message.text()}`);
  });

  // Menu: open, keyboard nav, select, Escape restore, outside click.
  await gotoDocs(page, "/docs/components/menu/");
  await waitForMounted(page);
  const trigger = page.getByRole("button", { name: "Task actions" });
  await trigger.click();
  const menu = page.getByRole("menu", { name: "Task actions" });
  await expect(menu).toBeVisible();
  await expect(page.getByRole("menuitem", { name: "Move issue" })).toBeFocused();
  await page.keyboard.press("ArrowDown");
  await expect(page.getByRole("menuitem", { name: "Archive issue" })).toBeFocused();
  await page.keyboard.press("ArrowDown");
  await expect(page.getByRole("menuitem", { name: "Delete issue" })).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(menu).toBeHidden();
  await expect(previewHost(page).locator("[data-kit-preview-root] [role=status]")).toHaveText(
    "Last action: delete",
  );
  await expect(trigger).toBeFocused();
  await trigger.click();
  await page.locator(".md-content h1").click();
  await expect(menu).toBeHidden();

  // SelectDropdown: pick an option and return focus to the trigger.
  await gotoDocs(page, "/docs/components/select-dropdown/");
  await waitForMounted(page);
  const select = page.getByRole("combobox", { name: /^Sort:/ });
  await select.click();
  await expect(page.getByRole("listbox")).toBeVisible();
  await page.getByRole("option", { name: "Newest" }).click();
  await expect(select).toHaveAccessibleName("Sort: Newest");
  await expect(select).toBeFocused();

  // Modal: focus trap, Escape and focus restoration.
  await gotoDocs(page, "/docs/components/modal/");
  await waitForMounted(page);
  const openModal = page.getByRole("button", { name: "Delete session" });
  await openModal.click();
  const dialog = page.getByRole("dialog", { name: "Delete session" });
  await expect(dialog).toBeVisible();
  await expect(dialog).toBeFocused();
  for (let i = 0; i < 4; i += 1) {
    await page.keyboard.press("Tab");
    await expect(dialog.locator(":focus")).toHaveCount(1);
  }
  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
  await expect(openModal).toBeFocused();

  // Tooltip: focus/hover show, Escape hides, accessible description is in root.
  await gotoDocs(page, "/docs/components/tooltip/");
  await waitForMounted(page);
  const branch = page.getByRole("button", { name: "Update branch" });
  await branch.hover();
  await expect(page.getByRole("tooltip")).toBeVisible();
  await expect(page.getByRole("tooltip")).toHaveText("Rebases and fast-forwards the branch");
  await page.keyboard.press("Escape");
  await expect(page.getByRole("tooltip")).toBeHidden();
  await branch.focus();
  await expect(page.getByRole("tooltip")).toBeVisible();
  await expect(branch).toHaveAccessibleDescription("Rebases and fast-forwards the branch");

  // CommandPalette: open, filter, run, restore focus.
  await gotoDocs(page, "/docs/components/command-palette/");
  await waitForMounted(page);
  const openPalette = page.getByRole("button", { name: "Open command palette" });
  await openPalette.click();
  const palette = page.getByRole("dialog", { name: "Command palette" });
  await expect(palette).toBeVisible();
  const search = palette.getByRole("combobox");
  await expect(search).toBeFocused();
  await search.fill("theme");
  await page.keyboard.press("Enter");
  await expect(palette).toBeHidden();
  await expect(previewHost(page).locator("[data-kit-preview-root] [role=status]")).toHaveText(
    "Last command: Toggle theme",
  );
  await expect(openPalette).toBeFocused();

  // DatePicker: open, pick a day, focus restore.
  await gotoDocs(page, "/docs/components/date-picker/");
  await waitForMounted(page);
  const dateTrigger = page.getByRole("button", { name: /^Start date:/ });
  await dateTrigger.click();
  const dateDialog = page.getByRole("dialog", { name: "Select date" });
  await expect(dateDialog).toBeVisible();
  await dateDialog.locator(".kit-calendar__day:not(.outside)").filter({ hasText: /^20$/ }).click();
  await expect(dateDialog).toBeHidden();
  await expect(dateTrigger).toHaveAccessibleName("Start date: Sep 20, 2026");
  await expect(dateTrigger).toBeFocused();

  expect(errors).toEqual([]);
});

test("AppSidebar preview links are stubbed", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await gotoDocs(page, "/docs/components/app-sidebar/");
  await waitForMounted(page);
  const host = previewHost(page);
  const menu = host.getByRole("button", { name: "Open navigation" });
  await menu.click();
  await host.getByRole("link", { name: "History", exact: true }).click();
  await expect(host.locator("main")).toContainText("Viewing History.");
  await expect(page).toHaveURL(/\/docs\/components\/app-sidebar\/$/);
  await menu.click();
  await host.getByRole("link", { name: "Home", exact: true }).click();
  await expect(host.locator("main")).toContainText("Sample home page.");
  await expect(page).toHaveURL(/\/docs\/components\/app-sidebar\/$/);
  expect(errors).toEqual([]);
});

test("theme toggle syncs kit tokens inside shadow previews", async ({ page }) => {
  await gotoDocs(page, "/docs/components/button/");
  await waitForMounted(page);
  const save = previewHost(page).locator(".kit-button").filter({ hasText: "Save" });
  await expect(save).toHaveCount(1);
  const light = await save.evaluate((el) => getComputedStyle(el).backgroundColor);
  expect(await page.evaluate(() => document.documentElement.classList.contains("dark"))).toBe(
    false,
  );

  await page.locator('label[for="__palette_1"]').click();
  await expect
    .poll(() => page.evaluate(() => document.body.getAttribute("data-md-color-scheme")))
    .toBe("slate");
  await expect
    .poll(() => page.evaluate(() => document.documentElement.classList.contains("dark")))
    .toBe(true);
  await expect
    .poll(() => save.evaluate((el) => getComputedStyle(el).backgroundColor))
    .not.toBe(light);
});

test("client-only scenarios reserve a placeholder and mount on the client", async ({
  page,
  request,
}) => {
  const html = await (await request.get("/docs/components/markdown-diff/")).text();
  expect(html).toContain('data-kit-preview-ssr="false"');
  expect(html).toContain("min-height: 180px");
  const hostMatch = html.match(
    /<div class="kit-preview-host"[^>]*data-kit-preview="markdown-diff\/default"[^>]*>([\s\S]*?)<\/div>/,
  );
  expect(hostMatch?.[1] ?? "").not.toContain("template shadowrootmode");
  expect(hostMatch?.[1] ?? "").toContain("Preview loads on the client.");

  await gotoDocs(page, "/docs/components/markdown-diff/");
  await waitForMounted(page);
  const host = previewHost(page);
  await expect(host).toHaveAttribute("data-kit-preview-ssr", "false");
  await expect(host.locator(".kit-markdown-diff")).toBeVisible();
});

test("instant navigation upgrades DSD, unmounts old hosts, and mounts new previews", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await gotoDocs(page, "/docs/components/button/");
  await waitForMounted(page);
  await expect(previewHost(page).locator(".kit-button").first()).toBeVisible();

  // Use Zensical instant navigation to another component page.
  await page.locator('nav a[href$="components/avatar/"]').first().click();
  await expect(page).toHaveURL(/\/docs\/components\/avatar\/$/);
  await expect(page.locator(".md-content h1").first()).toContainText("Avatar");
  await waitForMounted(page);
  await expect(page.locator(".kit-preview-host[data-kit-preview^='button/']")).toHaveCount(0);
  await expect(page.locator('template[shadowrootmode="open"]')).toHaveCount(0);

  await page.locator('nav a[href$="components/button/"]').first().click();
  await expect(page).toHaveURL(/\/docs\/components\/button\/$/);
  await expect(page.locator(".md-content h1").first()).toContainText("Button");
  await waitForMounted(page);
  await expect(page.locator(".kit-preview-host")).toHaveCount(3);
  await expect(page.locator('template[shadowrootmode="open"]')).toHaveCount(0);
  expect(errors).toEqual([]);
});

for (const slug of ["diff-viewer", "pierre-file-diff"]) {
  test(`flush previews fill the host box without padding (${slug})`, async ({ page }) => {
    await gotoDocs(page, `/docs/components/${slug}/`);
    await waitForMounted(page);
    const host = previewHost(page);
    await expect(host).toHaveAttribute("data-kit-preview-flush", "true");
    expect(await host.evaluate((el) => getComputedStyle(el).padding)).toBe("0px");
  });
}

test("demo gallery remains reachable at the deployment root", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator(".content__heading").first()).toBeVisible();
});
