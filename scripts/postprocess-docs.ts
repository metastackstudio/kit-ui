// Replaces `kit-demo` fences in built Zensical HTML with live-preview hosts.
// Non-ssr:false scenarios are pre-rendered with svelte/server into Declarative
// Shadow DOM; `ssr: false` scenarios emit an empty host with reserved height
// and mount on the client. Fails on unknown names and SSR errors.
import { Glob } from "bun";
import { readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import type { PreviewComponentMeta, PreviewScenarioMeta } from "../src/previews/types";

export interface ScenarioEntry {
  id: string;
  slug: string;
  name: string;
  component: PreviewComponentMeta;
  scenario: PreviewScenarioMeta;
}

export interface PreviewRenderResult {
  body: string;
  head?: string;
}

export interface PreviewProcessOptions {
  /** Public base URL of the preview assets, ending in a slash. */
  base?: string;
  renderScenario?: (id: string) => PreviewRenderResult;
}

const ROOT = fileURLToPath(new URL("..", import.meta.url));
const SCENARIOS_DIR = path.join(ROOT, "src/previews/scenarios");
const SCENARIO_ID = /^[a-z0-9][a-z0-9-]*\/[a-z0-9][a-z0-9-]*$/;
const DEFAULT_BASE = "/docs/assets/previews/";

function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function decodeHtml(value: string): string {
  return value
    .replaceAll("&lt;", "<")
    .replaceAll("&gt;", ">")
    .replaceAll("&quot;", '"')
    .replaceAll("&#39;", "'")
    .replaceAll("&amp;", "&");
}

function stripTags(html: string): string {
  return decodeHtml(html.replace(/<[^>]*>/g, ""));
}

export async function loadPreviewCatalog(
  scenariosDir = SCENARIOS_DIR,
): Promise<Map<string, ScenarioEntry>> {
  const catalog = new Map<string, ScenarioEntry>();
  const dirs = readdirSync(scenariosDir, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name)
    .sort();
  for (const slug of dirs) {
    const dir = path.join(scenariosDir, slug);
    const metaFile = path.join(dir, "meta.ts");
    try {
      statSync(metaFile);
    } catch {
      throw new Error(`preview scenario directory "${slug}" is missing meta.ts`);
    }
    const module = (await import(pathToFileURL(metaFile).href)) as {
      default?: PreviewComponentMeta;
    };
    const meta = module.default;
    if (!meta || typeof meta.title !== "string" || typeof meta.scenarios !== "object") {
      throw new Error(`preview scenario directory "${slug}" has an invalid meta.ts default export`);
    }
    if (meta.docs !== undefined && typeof meta.docs !== "string") {
      throw new Error(`preview scenario directory "${slug}" meta.docs must be a string`);
    }
    for (const [name, scenario] of Object.entries(meta.scenarios)) {
      const id = `${slug}/${name}`;
      if (!SCENARIO_ID.test(id)) throw new Error(`invalid preview scenario name: ${id}`);
      if (!scenario || typeof scenario.title !== "string") {
        throw new Error(`preview scenario "${id}" is missing a title`);
      }
      if (scenario.interactive !== undefined && typeof scenario.interactive !== "boolean") {
        throw new Error(`preview scenario "${id}" interactive must be a boolean`);
      }
      if (scenario.ssr !== undefined && typeof scenario.ssr !== "boolean") {
        throw new Error(`preview scenario "${id}" ssr must be a boolean`);
      }
      catalog.set(id, { id, slug, name, component: meta, scenario });
    }
  }
  return catalog;
}

function hostAttributes(entry: ScenarioEntry): string[] {
  const interactive = entry.scenario.interactive !== false;
  const ssr = entry.scenario.ssr !== false;
  const attributes = [
    'class="kit-preview-host"',
    `data-kit-preview="${escapeHtml(entry.id)}"`,
    `data-kit-preview-component="${escapeHtml(entry.slug)}"`,
    `data-kit-preview-scenario="${escapeHtml(entry.name)}"`,
    `data-kit-preview-interactive="${interactive}"`,
    `data-kit-preview-ssr="${ssr}"`,
  ];
  if (!ssr) {
    attributes.push(
      `style="min-height: ${escapeHtml(entry.scenario.placeholderHeight ?? "120px")}"`,
    );
  }
  return attributes;
}

function previewHost(entry: ScenarioEntry, options: PreviewProcessOptions): string {
  const ssr = entry.scenario.ssr !== false;
  const attributes = hostAttributes(entry);
  const fallback = `<div class="kit-preview-fallback" role="status">${
    ssr ? "Loading preview…" : "Preview loads on the client."
  }</div>`;
  if (!ssr) {
    return `<div ${attributes.join(" ")}>${fallback}</div>`;
  }
  if (!options.renderScenario) {
    throw new Error(`SSR renderer is not available for preview scenario "${entry.id}"`);
  }
  let rendered: PreviewRenderResult;
  try {
    rendered = options.renderScenario(entry.id);
  } catch (error) {
    const detail = error instanceof Error ? error.message : String(error);
    throw new Error(`SSR render failed for preview scenario "${entry.id}": ${detail}`, {
      cause: error,
    });
  }
  const base = (options.base ?? DEFAULT_BASE).replace(/\/?$/, "/");
  const cssHref = `${base}previews.css`;
  const template = `<template shadowrootmode="open"><link rel="stylesheet" href="${escapeHtml(cssHref)}" data-kit-preview-css><div data-kit-preview-root>${rendered.body}</div></template>`;
  return `<div ${attributes.join(" ")}>${template}${fallback}</div>`;
}

const FENCE_BLOCK =
  /<div class="[^"]*\blanguage-text\b[^"]*\bhighlight\b[^"]*">\s*<pre[\s\S]*?<\/pre>\s*<\/div>/g;

export function processPreviewFences(
  html: string,
  file: string,
  catalog: Map<string, ScenarioEntry>,
  options: PreviewProcessOptions = {},
): {
  html: string;
  count: number;
} {
  let count = 0;
  const output = html.replace(FENCE_BLOCK, (block) => {
    const pre = block.match(/<pre[\s\S]*?<\/pre>/)?.[0] ?? "";
    const id = stripTags(pre).trim();
    if (!SCENARIO_ID.test(id)) return block;
    const entry = catalog.get(id);
    if (!entry) throw new Error(`unknown preview scenario "${id}" in ${file}`);
    count += 1;
    return previewHost(entry, options);
  });
  return { html: output, count };
}

async function main(): Promise<void> {
  const args = process.argv.slice(2);
  const argValue = (name: string): string | undefined => {
    const index = args.indexOf(name);
    return index >= 0 ? args[index + 1] : undefined;
  };
  const siteDir = path.resolve(ROOT, argValue("--site-dir") ?? "dist/docs");
  const base = argValue("--base") ?? process.env["KIT_UI_PREVIEWS_BASE"] ?? DEFAULT_BASE;
  const catalog = await loadPreviewCatalog();

  const ssrBundle = path.join(ROOT, "node_modules/.cache/kit-ui-previews/build/ssr-entry.js");
  const ssrModule = (await import(pathToFileURL(ssrBundle).href)) as {
    renderScenario: (id: string) => PreviewRenderResult;
  };
  const rendered = new Map<string, PreviewRenderResult>();
  const renderScenario = (id: string): PreviewRenderResult => {
    const cached = rendered.get(id);
    if (cached) return cached;
    const result = ssrModule.renderScenario(id);
    rendered.set(id, result);
    return result;
  };

  const files = [...new Glob("**/*.html").scanSync({ cwd: siteDir })].sort();
  let total = 0;
  for (const relative of files) {
    const file = path.join(siteDir, relative);
    const original = readFileSync(file, "utf8");
    const { html, count } = processPreviewFences(original, relative, catalog, {
      base,
      renderScenario,
    });
    if (count === 0) continue;
    if (html === original) continue;
    writeFileSync(file, html);
    total += count;
  }
  console.log(
    `previews: injected ${total} preview${total === 1 ? "" : "s"} across ${files.length} HTML files (${catalog.size} scenarios registered)`,
  );
}

if (import.meta.main) await main();
