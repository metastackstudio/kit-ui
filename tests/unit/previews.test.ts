import { describe, expect, test } from "bun:test";
import { Glob } from "bun";
import { readFileSync } from "node:fs";
import path from "node:path";
import {
  loadPreviewCatalog,
  processPreviewFences,
  type ScenarioEntry,
} from "../../scripts/postprocess-docs";

const ROOT = path.resolve(import.meta.dir, "../..");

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
      component: { title: "Demo", scenarios: {} },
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
});
