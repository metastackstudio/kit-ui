import { expect, test } from "@playwright/test";

const GATED_SCENARIOS = [
  "diff-viewer/default",
  "markdown-diff/default",
  "mermaid/default",
  "pierre-file-diff/default",
  "video-player/default",
  "virtual-list/default",
  "virtual-table/default",
];
const HEAVY_CHUNK =
  /\/(?:mermaid|markdown-diff|diff-viewer|pierre-file-diff|video-player|virtual-list|virtual-table)-[^/]*\.js$/;

test("all-components index lists every component in searchable Markdown", async ({
  page,
  request,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto("/docs/components/", { waitUntil: "domcontentloaded" });
  await expect(page.locator(".md-content h1").first()).toContainText("All components");

  const info = await page.locator(".md-content").evaluate((content) => {
    const headings = [...content.querySelectorAll("h2")].map((heading) =>
      (heading.textContent ?? "").replace(/¶$/, "").trim(),
    );
    const previewEntries =
      content.querySelectorAll(".kit-preview-host").length +
      content.querySelectorAll("[data-kit-preview-load]").length;
    const links = [...content.querySelectorAll("p a")].map((anchor) => ({
      text: anchor.textContent?.trim() ?? "",
      href: anchor instanceof HTMLAnchorElement ? new URL(anchor.href).pathname : "",
    }));
    return { headings, previewEntries, links, text: content.textContent ?? "" };
  });
  expect(info.headings.length).toBeGreaterThan(70);
  expect(info.previewEntries).toBe(info.headings.length);
  expect(new Set(info.headings).size).toBe(info.headings.length);
  expect(info.headings).toContain("Button");
  expect(info.headings).toContain("Mermaid diagrams");
  expect(info.text).toContain("Disclosure is a collapsible section");
  expect(info.text).toContain("Opt-in mermaid rendering");
  expect(info.links.length).toBe(info.headings.length);
  for (const link of info.links) {
    expect(link.href).toMatch(/^\/docs\/components\/[a-z0-9-]+\/$/);
  }
  expect(new Set(info.links.map((link) => link.href)).size).toBe(info.links.length);

  const searchResponse = await request.get("/docs/search.json");
  expect(searchResponse.ok()).toBe(true);
  const search = (await searchResponse.json()) as {
    items?: Array<{ location?: string; title?: string; text?: string }>;
  };
  const mermaid = (search.items ?? []).find(
    (item) => item.location === "components/#mermaid-diagrams",
  );
  expect(mermaid?.title).toBe("Mermaid diagrams");
  expect(mermaid?.text).toContain("Opt-in mermaid rendering");

  await page
    .locator(".md-content p a")
    .filter({ hasText: /^Button reference$/ })
    .click();
  await expect(page).toHaveURL(/\/docs\/components\/button\/$/);
  await expect(page.locator(".md-content h1").first()).toContainText("Button");
  expect(errors).toEqual([]);
});

test("document header offers Markdown twins, llms.txt, and source links", async ({
  page,
  request,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));

  await page.goto("/docs/components/button/", { waitUntil: "domcontentloaded" });
  await expect(page.locator(".md-path")).toHaveCount(0);
  const header = page.locator(".md-content .kit-page-actions");
  await expect(header).toBeVisible();
  expect(
    await page.locator(".md-content").evaluate((content) => {
      const actions = content.querySelector(".kit-page-actions");
      const heading = content.querySelector("h1");
      return Boolean(
        actions &&
        heading &&
        actions.compareDocumentPosition(heading) & Node.DOCUMENT_POSITION_FOLLOWING,
      );
    }),
  ).toBe(true);

  const viewMarkdown = header.locator("[data-view-markdown]");
  await expect(viewMarkdown).toHaveText("View as Markdown");
  expect(
    await viewMarkdown.evaluate((link) => new URL((link as HTMLAnchorElement).href).pathname),
  ).toBe("/docs/components/button.md");
  const copyMarkdown = header.locator("[data-copy-markdown]");
  await expect(copyMarkdown).toHaveText("Copy Markdown");
  await expect(copyMarkdown).toHaveAttribute("data-copy-markdown", "../button.md");
  const llmsLink = header.locator("a.kit-md-action").filter({ hasText: "llms.txt" });
  await expect(llmsLink).toHaveText("llms.txt");
  expect(
    await llmsLink.evaluate((link) => new URL((link as HTMLAnchorElement).href).pathname),
  ).toBe("/docs/llms.txt");

  const markdown = await request.get("/docs/components/button.md");
  expect(markdown.ok()).toBe(true);
  expect(markdown.headers()["content-type"]).toContain("text/markdown");
  expect(markdown.headers()["content-disposition"]).toBe("inline");
  const markdownText = await markdown.text();
  expect(markdownText).toContain("```kit-demo\nbutton/variants\n```");
  expect(markdownText.startsWith("# Button\n")).toBe(true);
  expect(markdownText).not.toContain("preview:");
  const llms = await request.get("/docs/llms.txt");
  expect(llms.ok()).toBe(true);
  expect(await llms.text()).toContain(
    "[Button](https://metastack.studio/kit-ui-docs/components/button.md)",
  );

  await expect(header.locator('a[rel="edit"]')).toHaveAttribute(
    "href",
    "https://github.com/kenn-io/kit-ui/edit/main/docs/components/button.md",
  );
  await expect(header.locator('a[title="View source of this page"]')).toHaveAttribute(
    "href",
    "https://github.com/kenn-io/kit-ui/raw/main/docs/components/button.md",
  );

  await page.context().grantPermissions(["clipboard-read", "clipboard-write"]);
  await copyMarkdown.click();
  await expect(copyMarkdown).toHaveText("Copied");
  await expect(copyMarkdown).toBeEnabled();
  const copiedMarkdown = await page.evaluate(() => navigator.clipboard.readText());
  expect(copiedMarkdown).toContain("# Button");
  expect(copiedMarkdown).not.toContain("preview:");

  await viewMarkdown.click();
  await expect(page).toHaveURL(/\/docs\/components\/button\.md$/);
  await expect(page.locator("body")).toContainText("# Button");

  await page.goto("/docs/components/", { waitUntil: "domcontentloaded" });
  const indexHeader = page.locator(".md-content .kit-page-actions");
  expect(
    await indexHeader
      .locator("[data-view-markdown]")
      .evaluate((link) => new URL((link as HTMLAnchorElement).href).pathname),
  ).toBe("/docs/components.md");
  const indexMarkdown = await request.get("/docs/components.md");
  expect(indexMarkdown.ok()).toBe(true);
  const indexMarkdownText = await indexMarkdown.text();
  expect(indexMarkdownText).toContain("# All components");
  expect(indexMarkdownText).toMatch(/^<!-- Generated by/);
  await indexHeader.locator("[data-copy-markdown]").click();
  await expect(indexHeader.locator("[data-copy-markdown]")).toHaveText("Copied");
  const indexClipboard = await page.evaluate(() => navigator.clipboard.readText());
  expect(indexClipboard).toMatch(/^# All components/);
  expect(indexClipboard).not.toContain("Generated by scripts/generate-previews-index.ts");

  await page.goto("/docs/", { waitUntil: "domcontentloaded" });
  expect(
    await page
      .locator(".md-content .kit-page-actions [data-view-markdown]")
      .evaluate((link) => new URL((link as HTMLAnchorElement).href).pathname),
  ).toBe("/docs/index.md");
  expect(errors).toEqual([]);
});

test("header links to Discord beside search and repository", async ({ page }) => {
  await page.goto("/docs/components/", { waitUntil: "domcontentloaded" });
  const link = page.locator(".md-header a.kit-discord-link");
  await expect(link).toBeVisible();
  await expect(link).toHaveAttribute("href", "https://discord.gg/fDnmxB8Wkq");
  await expect(link).toHaveAttribute("title", "Join Discord");
  await expect(link).toHaveAttribute("aria-label", "Join Discord");
  await expect(link).toHaveAttribute("target", "_blank");
  await expect(link).toHaveAttribute("rel", "noopener noreferrer");
  await expect(link.locator("svg")).toBeVisible();

  const positions = await page.locator(".md-header").evaluate((header) => {
    const search = header.querySelector(".md-search")?.getBoundingClientRect();
    const discord = header.querySelector(".kit-discord-link")?.getBoundingClientRect();
    const source = header.querySelector(".md-header__source")?.getBoundingClientRect();
    return {
      searchRight: search?.right ?? Number.NaN,
      discordLeft: discord?.left ?? Number.NaN,
      discordRight: discord?.right ?? Number.NaN,
      sourceLeft: source?.left ?? Number.NaN,
    };
  });
  expect(positions.discordLeft).toBeGreaterThanOrEqual(positions.searchRight - 1);
  expect(positions.discordRight).toBeLessThanOrEqual(positions.sourceLeft + 1);

  const gaps = await page.locator(".md-header").evaluate((header) => {
    const rect = (selector: string) =>
      header.querySelector(selector)?.getBoundingClientRect() ?? new DOMRect();
    const search = rect(".md-search__button");
    const discord = rect(".kit-discord-link svg");
    const source = rect(".md-source__icon svg");
    return {
      searchToDiscord: discord.left - search.right,
      discordToSource: source.left - discord.right,
    };
  });
  expect(gaps.searchToDiscord).toBeGreaterThan(0);
  expect(gaps.discordToSource).toBeGreaterThanOrEqual(gaps.searchToDiscord);
  expect(gaps.discordToSource).toBeLessThanOrEqual(gaps.searchToDiscord * 2.5);

  const colors: Record<string, string> = {};
  for (const scheme of ["default", "slate"]) {
    if (scheme === "slate") await page.locator('label[for="__palette_1"]').click();
    await expect
      .poll(() => page.evaluate(() => document.body.getAttribute("data-md-color-scheme")))
      .toBe(scheme);
    const color = await link.evaluate((el) => getComputedStyle(el).color);
    const headerColor = await page
      .locator(".md-header")
      .evaluate((el) => getComputedStyle(el).color);
    expect(color).toBe(headerColor);
    colors[scheme] = color;
  }
  expect(colors["default"]).not.toBe(colors["slate"]);

  await link.hover();
  await expect
    .poll(() => link.evaluate((el) => getComputedStyle(el).color))
    .not.toBe(colors["slate"]);
});

test("heavy scenarios are gated and do not load before interaction or scroll", async ({
  page,
  request,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  const requestedScripts: string[] = [];
  page.on("request", (request) => {
    if (request.resourceType() === "script") requestedScripts.push(request.url());
  });
  const heavyRequests = () =>
    requestedScripts
      .map((url) => new URL(url).pathname)
      .filter((pathname) => HEAVY_CHUNK.test(pathname));

  const html = await (await request.get("/docs/components/")).text();
  for (const id of GATED_SCENARIOS) {
    expect(html).toContain(`data-kit-preview-load="${id}"`);
    expect(html).not.toContain(`data-kit-preview="${id}"`);
  }

  await page.goto("/docs/components/", { waitUntil: "domcontentloaded" });
  const firstMounted = page.locator('.kit-preview-host[data-kit-preview-mounted="true"]').first();
  await expect(firstMounted).toBeVisible({ timeout: 10_000 });
  await page.waitForTimeout(300);
  for (const id of GATED_SCENARIOS) {
    await expect(page.locator(`[data-kit-preview-load="${id}"]`)).toHaveCount(1);
  }
  expect(heavyRequests()).toEqual([]);
  const hosts = page.locator(".kit-preview-host");
  const hostCount = await hosts.count();
  const mountedCount = await page
    .locator('.kit-preview-host[data-kit-preview-mounted="true"]')
    .count();
  expect(hostCount).toBeGreaterThan(60);
  expect(mountedCount).toBeLessThan(hostCount);

  await page.evaluate(async () => {
    for (let y = 0; y < document.documentElement.scrollHeight; y += 600) {
      window.scrollTo(0, y);
      await new Promise((resolve) => setTimeout(resolve, 80));
    }
  });
  await expect
    .poll(() => page.locator('.kit-preview-host[data-kit-preview-mounted="true"]').count(), {
      timeout: 20_000,
    })
    .toBe(hostCount);
  expect(heavyRequests()).toEqual([]);

  const gate = page.locator('[data-kit-preview-load="markdown-diff/default"]');
  await gate.scrollIntoViewIfNeeded();
  await gate.click();
  const mounted = page.locator('.kit-preview-host[data-kit-preview="markdown-diff/default"]');
  await expect(mounted).toHaveAttribute("data-kit-preview-mounted", "true", { timeout: 15_000 });
  await expect(mounted.locator(".kit-markdown-diff")).toBeVisible();
  await expect(gate).toHaveCount(0);
  const loaded = heavyRequests();
  expect(loaded.some((pathname) => pathname.includes("/chunks/markdown-diff-"))).toBe(true);
  for (const id of GATED_SCENARIOS.filter((id) => id !== "markdown-diff/default")) {
    const slug = id.split("/")[0];
    expect(loaded.some((pathname) => pathname.includes(`/chunks/${slug}-`))).toBe(false);
  }
  expect(errors).toEqual([]);
});
