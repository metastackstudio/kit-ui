import { describe, expect, test } from "bun:test";
import { mkdtempSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import {
  generateLlmsTxt,
  markdownTwinPath,
  navMarkdownSources,
  publishMarkdownTwins,
} from "../../scripts/postprocess-docs";

const ROOT = path.resolve(import.meta.dir, "../..");
const CONFIG = readFileSync(path.join(ROOT, "zensical.toml"), "utf8");

describe("docs metadata", () => {
  test("markdownTwinPath flattens section index pages", () => {
    expect(markdownTwinPath("index.md")).toBe("index.md");
    expect(markdownTwinPath("theming.md")).toBe("theming.md");
    expect(markdownTwinPath("components/index.md")).toBe("components.md");
    expect(markdownTwinPath("components/button.md")).toBe("components/button.md");
  });

  test("navMarkdownSources reads every nav page in order without duplicates", () => {
    const sources = navMarkdownSources(CONFIG);
    expect(sources[0]).toBe("index.md");
    expect(sources).toContain("components/index.md");
    expect(sources).toContain("components/virtual-table.md");
    expect(new Set(sources).size).toBe(sources.length);
    expect(sources.every((source) => source.endsWith(".md"))).toBe(true);
  });

  test("navMarkdownSources rejects unsafe or empty nav paths", () => {
    expect(() => navMarkdownSources('nav = [{"Overview" = "../secret.md"}]')).toThrow(
      /unsafe Markdown path/,
    );
    expect(() => navMarkdownSources("nav = []")).toThrow(/lists no Markdown documents/);
  });

  test("publishMarkdownTwins copies nav sources and section aliases", () => {
    const dir = mkdtempSync(path.join(os.tmpdir(), "kit-ui-docs-"));
    try {
      const docsDir = path.join(dir, "docs");
      const siteDir = path.join(dir, "site");
      mkdirSync(path.join(docsDir, "components"), { recursive: true });
      writeFileSync(path.join(docsDir, "index.md"), "# Overview\n");
      writeFileSync(path.join(docsDir, "components/index.md"), "# All components\n");
      writeFileSync(
        path.join(docsDir, "components/button.md"),
        "---\npreview:\n  title: Button\n---\n# Button\n",
      );

      const count = publishMarkdownTwins(docsDir, siteDir, [
        "index.md",
        "components/index.md",
        "components/button.md",
      ]);
      expect(count).toBe(4);
      expect(readFileSync(path.join(siteDir, "index.md"), "utf8")).toBe("# Overview\n");
      expect(readFileSync(path.join(siteDir, "components/index.md"), "utf8")).toBe(
        "# All components\n",
      );
      expect(readFileSync(path.join(siteDir, "components.md"), "utf8")).toBe("# All components\n");
      expect(readFileSync(path.join(siteDir, "components/button.md"), "utf8")).toBe("# Button\n");
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  test("generateLlmsTxt lists every nav twin with a page summary", () => {
    const dir = mkdtempSync(path.join(os.tmpdir(), "kit-ui-llms-"));
    try {
      mkdirSync(path.join(dir, "components"), { recursive: true });
      writeFileSync(
        path.join(dir, "index.md"),
        "<!-- comment -->\n\n# kit-ui\n\nShared components for **apps**.\n",
      );
      writeFileSync(
        path.join(dir, "components/index.md"),
        "# All components\n\nEvery one listed.\n",
      );
      const text = generateLlmsTxt(
        [
          "[project]",
          'site_url = "https://example.test/docs/"',
          'site_description = "Test docs."',
          "nav = [",
          '  {"Overview" = "index.md"},',
          '  {"Components" = [{"All components" = "components/index.md"}]},',
          "]",
        ].join("\n"),
        dir,
      );
      expect(text).toContain("> Test docs.");
      expect(text).toContain(
        "- [Overview](https://example.test/docs/index.md): Shared components for apps.",
      );
      expect(text).toContain(
        "- [All components](https://example.test/docs/components.md): Every one listed.",
      );
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  test("Vercel serves Markdown twins and llms.txt inline", () => {
    const config = JSON.parse(readFileSync(path.join(ROOT, "vercel.json"), "utf8")) as {
      headers?: Array<{ source: string; headers: Array<{ key: string; value: string }> }>;
    };
    const findHeader = (source: string, key: string) =>
      config.headers
        ?.find((rule) => rule.source === source)
        ?.headers.find((header) => header.key.toLowerCase() === key.toLowerCase())?.value;
    expect(findHeader("/(.*)\\.md", "Content-Type")).toBe("text/markdown; charset=utf-8");
    expect(findHeader("/(.*)\\.md", "Content-Disposition")).toBe("inline");
    expect(findHeader("/llms\\.txt", "Content-Type")).toBe("text/plain; charset=utf-8");
    expect(findHeader("/llms\\.txt", "Content-Disposition")).toBe("inline");
  });

  test("every nav source has a published twin and llms entry in the built config", () => {
    const sources = navMarkdownSources(CONFIG);
    const text = generateLlmsTxt(CONFIG, path.join(ROOT, "docs"));
    for (const source of sources) {
      const twin = markdownTwinPath(source);
      expect(text).toContain(`https://metastack.studio/kit-ui-docs/${twin}`);
    }
  });
});
