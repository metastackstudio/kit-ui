// Loads preview metadata from docs front matter and optional scenario index.ts
// `meta` exports. Bun-side scripts read those index modules through a small
// plugin that stubs their Vite-only `.svelte` / `?raw` imports.
import { plugin } from "bun";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import type {
  PreviewComponentFrontMatter,
  PreviewComponentMeta,
  PreviewRuntimeMeta,
  PreviewScenarioEditorialMeta,
  PreviewScenarioMeta,
  PreviewScenarioModule,
  PreviewScenarioRuntimeMeta,
} from "../src/previews/types";

const ROOT = fileURLToPath(new URL("..", import.meta.url));
export const SCENARIOS_DIR = path.join(ROOT, "src/previews/scenarios");
export const DOCS_COMPONENTS_DIR = path.join(ROOT, "docs/components");

const FRONT_MATTER = /^\uFEFF?---[ \t]*\r?\n([\s\S]*?)\r?\n---[ \t]*(?:\r?\n|$)/;
const SCENARIO_ID = /^[a-z0-9][a-z0-9-]*\/[a-z0-9][a-z0-9-]*$/;

export interface ScenarioEntry {
  id: string;
  slug: string;
  name: string;
  component: PreviewComponentMeta;
  scenario: PreviewScenarioMeta;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function expectRecord(value: unknown, label: string): Record<string, unknown> {
  if (!isRecord(value)) throw new Error(`${label} must be a mapping`);
  return value;
}

function expectOnlyKeys(
  value: Record<string, unknown>,
  allowed: readonly string[],
  label: string,
): void {
  const allowedSet = new Set(allowed);
  for (const key of Object.keys(value)) {
    if (!allowedSet.has(key)) throw new Error(`${label} has unknown key "${key}"`);
  }
}

function expectString(value: unknown, label: string): string {
  if (typeof value !== "string" || value.length === 0) {
    throw new Error(`${label} must be a non-empty string`);
  }
  return value;
}

function optionalString(value: unknown, label: string): string | undefined {
  if (value === undefined) return undefined;
  if (typeof value !== "string") throw new Error(`${label} must be a string`);
  return value;
}

function optionalBoolean(value: unknown, label: string): boolean | undefined {
  if (value === undefined) return undefined;
  if (typeof value !== "boolean") throw new Error(`${label} must be a boolean`);
  return value;
}

/** Split YAML front matter from a Markdown document, preserving the body. */
export function splitFrontMatter(markdown: string): { yaml: string | null; body: string } {
  const match = FRONT_MATTER.exec(markdown);
  if (!match) return { yaml: null, body: markdown };
  const body = markdown.slice(match[0].length).replace(/^(?:[ \t]*\r?\n)+/, "");
  return { yaml: match[1] ?? "", body };
}

/** Remove YAML front matter before serving/copying a Markdown document. */
export function stripFrontMatter(markdown: string): string {
  return splitFrontMatter(markdown).body;
}

/** Parse and validate the `preview:` block from a component docs page. */
export function parsePreviewFrontMatter(
  markdown: string,
  file: string,
): PreviewComponentFrontMatter {
  const { yaml } = splitFrontMatter(markdown);
  if (yaml === null) {
    throw new Error(`${file}: missing YAML front matter with a preview block`);
  }
  let parsed: unknown;
  try {
    parsed = Bun.YAML.parse(yaml);
  } catch (error) {
    const detail = error instanceof Error ? error.message : String(error);
    throw new Error(`${file}: invalid YAML front matter: ${detail}`, { cause: error });
  }
  const root = expectRecord(parsed, `${file}: front matter`);
  const preview = expectRecord(root["preview"], `${file}: front matter preview`);
  expectOnlyKeys(preview, ["title", "description", "scenarios"], `${file}: preview`);
  const title = expectString(preview["title"], `${file}: preview.title`);
  const description = optionalString(preview["description"], `${file}: preview.description`);
  const rawScenarios = expectRecord(preview["scenarios"], `${file}: preview.scenarios`);
  const scenarioEntries = Object.entries(rawScenarios);
  if (scenarioEntries.length === 0) {
    throw new Error(`${file}: preview.scenarios must list at least one scenario`);
  }
  const scenarios: Record<string, PreviewScenarioEditorialMeta> = {};
  for (const [name, rawScenario] of scenarioEntries) {
    const label = `${file}: preview.scenarios.${name}`;
    const scenario = expectRecord(rawScenario, label);
    expectOnlyKeys(scenario, ["title", "description", "interactive"], label);
    const scenarioTitle = expectString(scenario["title"], `${label}.title`);
    const scenarioDescription = optionalString(scenario["description"], `${label}.description`);
    const interactive = optionalBoolean(scenario["interactive"], `${label}.interactive`);
    scenarios[name] = {
      title: scenarioTitle,
      ...(scenarioDescription === undefined ? {} : { description: scenarioDescription }),
      ...(interactive === undefined ? {} : { interactive }),
    };
  }
  return {
    title,
    ...(description === undefined ? {} : { description }),
    scenarios,
  };
}

function parseRuntimeMeta(value: unknown, file: string): PreviewRuntimeMeta {
  if (value === undefined) return {};
  const meta = expectRecord(value, `${file}: meta`);
  expectOnlyKeys(meta, ["scenarios"], `${file}: meta`);
  if (meta["scenarios"] === undefined) return {};
  const rawScenarios = expectRecord(meta["scenarios"], `${file}: meta.scenarios`);
  const scenarios: Record<string, PreviewScenarioRuntimeMeta> = {};
  for (const [name, rawScenario] of Object.entries(rawScenarios)) {
    const label = `${file}: meta.scenarios.${name}`;
    const scenario = expectRecord(rawScenario, label);
    expectOnlyKeys(scenario, ["ssr", "placeholderHeight", "flush"], label);
    const ssr = optionalBoolean(scenario["ssr"], `${label}.ssr`);
    const placeholderHeight = optionalString(
      scenario["placeholderHeight"],
      `${label}.placeholderHeight`,
    );
    const flush = optionalBoolean(scenario["flush"], `${label}.flush`);
    scenarios[name] = {
      ...(ssr === undefined ? {} : { ssr }),
      ...(placeholderHeight === undefined ? {} : { placeholderHeight }),
      ...(flush === undefined ? {} : { flush }),
    };
  }
  return { scenarios };
}

let importStubsRegistered = false;

function registerPreviewImportStubs(): void {
  if (importStubsRegistered) return;
  importStubsRegistered = true;
  const SCENARIO_INDEX = /\/src\/previews\/scenarios\/[^/]+\/index\.ts$/;
  plugin({
    name: "kit-ui-preview-module-stubs",
    setup(build) {
      build.onResolve({ filter: /.*/ }, (args) => {
        const importer = args.importer.split(path.sep).join("/");
        if (!SCENARIO_INDEX.test(importer)) return undefined;
        if (!args.path.startsWith(".")) return undefined;
        if (args.path.endsWith(".svelte?raw")) {
          const file = path.resolve(
            path.dirname(args.importer),
            args.path.slice(0, -".svelte?raw".length) + ".svelte",
          );
          return { path: file, namespace: "kit-ui-preview-raw" };
        }
        if (args.path.endsWith(".svelte")) {
          const file = path.resolve(path.dirname(args.importer), args.path);
          return { path: file, namespace: "kit-ui-preview-component" };
        }
        return undefined;
      });
      build.onLoad({ filter: /.*/, namespace: "kit-ui-preview-raw" }, (args) => ({
        contents: `export default ${JSON.stringify(readFileSync(args.path, "utf8"))};`,
        loader: "js",
      }));
      build.onLoad({ filter: /.*/, namespace: "kit-ui-preview-component" }, () => ({
        contents: "export default function PreviewStub() {}",
        loader: "js",
      }));
    },
  });
}

/**
 * Merge editorial metadata from docs/components/*.md front matter with the
 * optional runtime `meta` export of each scenarios/<slug>/index.ts.
 */
export async function loadPreviewCatalog(
  scenariosDir = SCENARIOS_DIR,
  docsDir = DOCS_COMPONENTS_DIR,
): Promise<Map<string, ScenarioEntry>> {
  registerPreviewImportStubs();
  const catalog = new Map<string, ScenarioEntry>();
  const slugs = readdirSync(scenariosDir, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name)
    .sort();
  const docsSlugs = readdirSync(docsDir)
    .filter((file) => file.endsWith(".md") && file !== "index.md")
    .map((file) => file.slice(0, -".md".length))
    .sort();
  const missingPages = slugs.filter((slug) => !docsSlugs.includes(slug));
  if (missingPages.length > 0) {
    throw new Error(
      `preview scenario directories missing docs pages: ${missingPages
        .map((slug) => `docs/components/${slug}.md`)
        .join(", ")}`,
    );
  }
  const missingDirs = docsSlugs.filter((slug) => !slugs.includes(slug));
  if (missingDirs.length > 0) {
    throw new Error(
      `component docs pages missing preview scenario directories: ${missingDirs.join(", ")}`,
    );
  }
  for (const slug of slugs) {
    const dir = path.join(scenariosDir, slug);
    const docsFile = path.join(docsDir, `${slug}.md`);
    const frontMatter = parsePreviewFrontMatter(
      readFileSync(docsFile, "utf8"),
      `docs/components/${slug}.md`,
    );
    const indexFile = path.join(dir, "index.ts");
    if (!existsSync(indexFile)) {
      throw new Error(`preview scenario directory "${slug}" is missing index.ts`);
    }
    const module = (await import(pathToFileURL(indexFile).href)) as Partial<PreviewScenarioModule>;
    if (!isRecord(module.scenarios)) {
      throw new Error(`src/previews/scenarios/${slug}/index.ts must export scenarios`);
    }
    const runtime = parseRuntimeMeta(module.meta, `src/previews/scenarios/${slug}/index.ts`);
    const scenarioNames = Object.keys(frontMatter.scenarios);
    const moduleScenarioNames = Object.keys(module.scenarios);
    for (const name of Object.keys(runtime.scenarios ?? {})) {
      if (!scenarioNames.includes(name)) {
        throw new Error(
          `src/previews/scenarios/${slug}/index.ts meta.scenarios names unknown scenario "${name}"`,
        );
      }
    }
    for (const name of scenarioNames) {
      if (!moduleScenarioNames.includes(name)) {
        throw new Error(
          `docs/components/${slug}.md preview.scenarios.${name} is missing from src/previews/scenarios/${slug}/index.ts`,
        );
      }
      const scenario = { ...frontMatter.scenarios[name]! };
      const runtimeScenario = runtime.scenarios?.[name];
      if (runtimeScenario) Object.assign(scenario, runtimeScenario);
      const id = `${slug}/${name}`;
      if (!SCENARIO_ID.test(id)) throw new Error(`invalid preview scenario name: ${id}`);
      catalog.set(id, {
        id,
        slug,
        name,
        component: { ...frontMatter, docs: `components/${slug}.md` },
        scenario,
      });
    }
    for (const name of moduleScenarioNames) {
      if (!scenarioNames.includes(name)) {
        throw new Error(
          `src/previews/scenarios/${slug}/index.ts exports scenario "${name}" with no docs front matter entry`,
        );
      }
    }
  }
  return catalog;
}
