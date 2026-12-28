import { describe, expect, test } from "bun:test";
import { Glob } from "bun";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { generatePreviewIndexMarkdown } from "../../scripts/generate-previews-index";
import { parsePreviewFrontMatter } from "../../scripts/preview-metadata";
import {
  loadPreviewCatalog,
  processPreviewFences,
  type ScenarioEntry,
} from "../../scripts/postprocess-docs";

const ROOT = path.resolve(import.meta.dir, "../..");

describe("preview docs front matter", () => {
  test("parses editorial metadata and rejects invalid fields", () => {
    const parsed = parsePreviewFrontMatter(
      "---\npreview:\n  title: Demo\n  scenarios:\n    default:\n      title: Overview\n      interactive: false\n---\n# Demo\n",
      "docs/components/demo.md",
    );
    expect(parsed).toEqual({
      title: "Demo",
      scenarios: { default: { title: "Overview", interactive: false } },
    });
    expect(() => parsePreviewFrontMatter("# Demo\n", "docs/components/demo.md")).toThrow(
      /missing YAML front matter/,
    );
    expect(() =>
      parsePreviewFrontMatter(
        "---\npreview:\n  title: Demo\n  scenarios:\n    default:\n      title: Overview\n      ssr: false\n---\n",
        "docs/components/demo.md",
      ),
    ).toThrow(/preview.scenarios.default has unknown key "ssr"/);
  });
});

describe("kit-demo preview coordinate", () => {
  test("every kit-demo fence in docs names a registered scenario", async () => {
    const catalog = await loadPreviewCatalog();
    expect(catalog.size).toBeGreaterThan(0);
    const missing: string[] = [];
    for (const file of new Glob("**/*.md").scanSync({ cwd: path.join(ROOT, "docs") })) {
      const source = readFileSync(path.join(ROOT, "docs", file), "utf8");
      for (const match of source.matchAll(/^```kit-demo\n([^\n]+)\n```$/gm)) {
        const id = match[1]!.trim();
        if (!catalog.has(id)) missing.push(`${file}: ${id}`);
      }
    }
    expect(missing).toEqual([]);
  });

  test("a fence becomes a DSD host with SSR markup and the previews stylesheet", async () => {
    const catalog = await loadPreviewCatalog();
    const fence =
      '<div class="language-text highlight"><pre><span></span><code>button/variants\n</code></pre></div>';
    const { html, count } = processPreviewFences(
      `<p>before</p>${fence}<p>after</p>`,
      "page.html",
      catalog,
      {
        base: "/docs/assets/previews/",
        renderScenario: (id) => {
          expect(id).toBe("button/variants");
          return { body: '<button class="ssr-markup">Save</button>' };
        },
      },
    );
    expect(count).toBe(1);
    expect(html).toContain('class="kit-preview-host"');
    expect(html).toContain('data-kit-preview="button/variants"');
    expect(html).toContain('data-kit-preview-component="button"');
    expect(html).toContain('data-kit-preview-scenario="variants"');
    expect(html).toContain('data-kit-preview-interactive="true"');
    expect(html).toContain('data-kit-preview-ssr="true"');
    expect(html).toContain('<template shadowrootmode="open">');
    expect(html).toContain(
      '<link rel="stylesheet" href="/docs/assets/previews/previews.css" data-kit-preview-css>',
    );
    expect(html).toContain(
      '<div data-kit-preview-root><button class="ssr-markup">Save</button></div>',
    );
    expect(html).toContain("</template>");
    expect(html).not.toContain("language-text");
  });

  test("ssr: false reserves the configured placeholder height and interactive: false is marked", () => {
    const fake = new Map<string, ScenarioEntry>();
    fake.set("demo/client-only", {
      id: "demo/client-only",
      slug: "demo",
      name: "client-only",
      component: { title: "Demo", docs: "components/demo.md", scenarios: {} },
      scenario: {
        title: "Client only",
        interactive: false,
        ssr: false,
        placeholderHeight: "240px",
      },
    });
    const fence =
      '<div class="language-text highlight"><pre><span></span><code>demo/client-only\n</code></pre></div>';
    const calls: string[] = [];
    const { html, count } = processPreviewFences(fence, "page.html", fake, {
      renderScenario: (id) => {
        calls.push(id);
        return { body: "should not render" };
      },
    });
    expect(calls).toEqual([]);
    expect(count).toBe(1);
    expect(html).toContain('data-kit-preview-interactive="false"');
    expect(html).toContain('data-kit-preview-ssr="false"');
    expect(html).toContain('style="min-height: 240px"');
    expect(html).toContain("Preview loads on the client.");
    expect(html).not.toContain("<template");
  });

  test("flush scenarios mark the host so it fills the box", () => {
    const fake = new Map<string, ScenarioEntry>();
    fake.set("demo/flush", {
      id: "demo/flush",
      slug: "demo",
      name: "flush",
      component: { title: "Demo", docs: "components/demo.md", scenarios: {} },
      scenario: { title: "Flush", ssr: false, flush: true },
    });
    const fence =
      '<div class="language-text highlight"><pre><span></span><code>demo/flush\n</code></pre></div>';
    const { html } = processPreviewFences(fence, "page.html", fake, {
      renderScenario: () => ({ body: "" }),
    });
    expect(html).toContain('data-kit-preview-flush="true"');
  });

  test("unknown scenario fails the build", async () => {
    const catalog = await loadPreviewCatalog();
    const fence =
      '<div class="language-text highlight"><pre><span></span><code>missing/nope\n</code></pre></div>';
    expect(() => processPreviewFences(fence, "page.html", catalog)).toThrow(
      /unknown preview scenario "missing\/nope" in page\.html/,
    );
  });

  test("SSR errors name the scenario and fail the build", async () => {
    const catalog = await loadPreviewCatalog();
    const fence =
      '<div class="language-text highlight"><pre><span></span><code>button/variants\n</code></pre></div>';
    expect(() =>
      processPreviewFences(fence, "page.html", catalog, {
        renderScenario: () => {
          throw new Error("window is not defined");
        },
      }),
    ).toThrow(/SSR render failed for preview scenario "button\/variants": window is not defined/);
  });

  test("docs front matter merges with optional index.ts runtime meta", async () => {
    const catalog = await loadPreviewCatalog();
    expect(catalog.get("button/variants")).toMatchObject({
      id: "button/variants",
      slug: "button",
      name: "variants",
      component: { title: "Button", docs: "components/button.md" },
      scenario: { title: "Tones and surfaces", interactive: true },
    });
    expect(catalog.get("markdown-diff/default")?.scenario).toMatchObject({
      ssr: false,
      placeholderHeight: "180px",
    });
    expect(catalog.get("diff-viewer/default")?.scenario).toMatchObject({
      ssr: false,
      flush: true,
      placeholderHeight: "360px",
    });
  });

  test("component docs pages, scenarios, and nav stay in sync", async () => {
    const catalog = await loadPreviewCatalog();
    const docsDir = path.join(ROOT, "docs/components");
    const docsPages = readdirSync(docsDir)
      .filter((file) => file.endsWith(".md"))
      .map((file) => `components/${file}`)
      .sort();
    const zensical = readFileSync(path.join(ROOT, "zensical.toml"), "utf8");
    const navPages = new Set(
      [...zensical.matchAll(/"(components\/[^"]+\.md)"/g)].map((match) => match[1]!),
    );

    expect(docsPages.filter((page) => !navPages.has(page))).toEqual([]);
    expect([...navPages].filter((page) => !docsPages.includes(page))).toEqual([]);

    const scenariosDir = path.join(ROOT, "src/previews/scenarios");
    const slugDirs = readdirSync(scenariosDir, { withFileTypes: true })
      .filter((entry) => entry.isDirectory())
      .map((entry) => entry.name)
      .sort();
    const componentPages = docsPages.filter((page) => page !== "components/index.md");
    const pageSlugs = componentPages.map((page) => path.basename(page, ".md"));
    expect(pageSlugs.filter((slug) => !slugDirs.includes(slug))).toEqual([]);
    expect(slugDirs.filter((slug) => !pageSlugs.includes(slug))).toEqual([]);

    const problems: string[] = [];
    for (const slug of slugDirs) {
      const dir = path.join(scenariosDir, slug);
      if (!existsSync(path.join(dir, "index.ts"))) problems.push(`${slug}: missing index.ts`);
      if (existsSync(path.join(dir, "meta.ts"))) {
        problems.push(`${slug}: meta.ts should live in docs front matter or index.ts meta`);
      }
      const entries = [...catalog.values()].filter((entry) => entry.slug === slug);
      expect(entries.length).toBeGreaterThan(0);
      for (const entry of entries) {
        if (!existsSync(path.join(dir, `${entry.name}.svelte`))) {
          problems.push(`${entry.id}: missing ${entry.name}.svelte`);
        }
        if (!entry.component.docs || !docsPages.includes(entry.component.docs)) {
          problems.push(`${entry.id}: docs must name a component docs page`);
        }
      }
      const files = readdirSync(dir)
        .filter((file) => file.endsWith(".svelte"))
        .map((file) => path.basename(file, ".svelte"))
        .sort();
      const keys = entries.map((entry) => entry.name).sort();
      if (JSON.stringify(files) !== JSON.stringify(keys)) {
        problems.push(
          `${slug}: scenario files ${files.join(",")} do not match front matter scenarios ${keys.join(",")}`,
        );
      }
    }
    expect(problems).toEqual([]);
  });

  test("every component docs page has at least one kit-demo reference", () => {
    const docsDir = path.join(ROOT, "docs/components");
    const missing: string[] = [];
    for (const file of readdirSync(docsDir).filter((name) => name.endsWith(".md"))) {
      const source = readFileSync(path.join(docsDir, file), "utf8");
      if (!/^```kit-demo\n[^\n]+\n```$/m.test(source)) missing.push(file);
    }
    expect(missing).toEqual([]);
  });

  test("all-components index is generated from the registry and links every component", async () => {
    const catalog = await loadPreviewCatalog();
    const expected = await generatePreviewIndexMarkdown(catalog);
    const committed = readFileSync(path.join(ROOT, "docs/components/index.md"), "utf8");
    expect(committed).toBe(expected);
    const slugs = [...new Set([...catalog.values()].map((entry) => entry.slug))];
    const fenceCount = (committed.match(/^```kit-demo\n/gm) ?? []).length;
    const gateCount = (committed.match(/data-kit-preview-load=/g) ?? []).length;
    expect((committed.match(/^## /gm) ?? []).length).toBe(slugs.length);
    expect(fenceCount + gateCount).toBe(slugs.length);
    for (const entry of catalog.values()) {
      if (entry.scenario.ssr === false) {
        expect(committed).not.toContain(`\`\`\`kit-demo\n${entry.id}\n\`\`\``);
      }
    }
    expect(committed).toContain(
      "](" + [...catalog.values()][0]!.component.docs!.replace(/^components\//, "") + ")",
    );
  });

  test("index generator escapes descriptions, gates client-only representatives, and prefers SSR", async () => {
    const entry = (
      slug: string,
      name: string,
      component: ScenarioEntry["component"],
      scenario: ScenarioEntry["scenario"],
    ): ScenarioEntry => ({ id: `${slug}/${name}`, slug, name, component, scenario });
    const fake = new Map<string, ScenarioEntry>();
    const clientScenario = { title: "Client", ssr: false, placeholderHeight: "200px" };
    fake.set(
      "gamma/client",
      entry(
        "gamma",
        "client",
        {
          title: "Gamma",
          description: "Browser only",
          docs: "components/gamma.md",
          scenarios: { client: clientScenario },
        },
        clientScenario,
      ),
    );
    fake.set(
      "gamma/ssr",
      entry(
        "gamma",
        "ssr",
        {
          title: "Gamma",
          description: "Browser only",
          docs: "components/gamma.md",
          scenarios: { client: clientScenario, ssr: { title: "SSR" } },
        },
        { title: "SSR" },
      ),
    );
    fake.set(
      "beta/default",
      entry(
        "beta",
        "default",
        {
          title: "Beta",
          description: "Only client",
          docs: "components/beta.md",
          scenarios: { default: clientScenario },
        },
        clientScenario,
      ),
    );
    fake.set(
      "alpha/default",
      entry(
        "alpha",
        "default",
        {
          title: "Alpha",
          description: "Uses <input> & details",
          docs: "components/alpha.md",
          scenarios: { default: { title: "Default" } },
        },
        { title: "Default" },
      ),
    );

    const markdown = await generatePreviewIndexMarkdown(fake);
    expect(markdown).toContain("Uses &lt;input&gt; &amp; details [Alpha reference](alpha.md)");
    expect(markdown).toContain("```kit-demo\nalpha/default\n```");
    expect(markdown).toContain('data-kit-preview-load="beta/default"');
    expect(markdown).not.toContain("```kit-demo\nbeta/default\n```");
    expect(markdown).toContain("```kit-demo\ngamma/ssr\n```");
    expect(markdown).not.toContain("gamma/client");
    expect(markdown.indexOf("## Alpha")).toBeLessThan(markdown.indexOf("## Beta"));
    expect(markdown.indexOf("## Beta")).toBeLessThan(markdown.indexOf("## Gamma"));
  });
});
