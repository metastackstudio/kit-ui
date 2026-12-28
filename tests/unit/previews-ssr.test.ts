import { plugin } from "bun";
import { describe, expect, test } from "bun:test";
import { readFile } from "node:fs/promises";
import type { Component } from "svelte";
import { compile, compileModule } from "svelte/compiler";
import { render } from "svelte/server";
import { loadPreviewCatalog } from "../../scripts/postprocess-docs";

// SSR smoke test for the docs preview scenarios: every non-ssr:false scenario
// must render through svelte/server with its deep component imports. Failures
// name the scenario and the offending access.
plugin({
  name: "compile-svelte-server",
  setup(build) {
    build.onLoad({ filter: /\.svelte$/ }, async (args) => {
      const source = await readFile(args.path, "utf8");
      const compiled = compile(source, { filename: args.path, generate: "server" });
      return { contents: compiled.js.code, loader: "js" };
    });
    build.onLoad({ filter: /\.svelte\.ts$/ }, async (args) => {
      const source = await readFile(args.path, "utf8");
      const js = new Bun.Transpiler({ loader: "ts" }).transformSync(source);
      const compiled = compileModule(js, { filename: args.path, generate: "server" });
      return { contents: compiled.js.code, loader: "js" };
    });
  },
});

const catalog = await loadPreviewCatalog();
const scenarios = [...catalog.values()].sort((left, right) => left.id.localeCompare(right.id));

function failure(error: unknown): string {
  if (!(error instanceof Error)) return String(error);
  const offending = (error.stack ?? "")
    .split("\n")
    .find((line) => line.includes("src/previews") || line.includes("src/lib"));
  return offending ? `${error.message}\n${offending.trim()}` : error.message;
}

describe("preview scenarios SSR smoke", () => {
  test("catalog has at least one SSR-rendered scenario", () => {
    expect(scenarios.some((entry) => entry.scenario.ssr !== false)).toBe(true);
  });

  for (const entry of scenarios) {
    if (entry.scenario.ssr === false) continue;
    test(`${entry.id} renders on the server`, async () => {
      try {
        const module = (await import(
          `../../src/previews/scenarios/${entry.slug}/${entry.name}.svelte`
        )) as { default: Component<Record<string, unknown>> };
        const body = render(module.default, { props: {} }).body;
        expect(typeof body).toBe("string");
        expect(body.length).toBeGreaterThan(0);
      } catch (error) {
        throw new Error(`${entry.id}: ${failure(error)}`);
      }
    });
  }
});
