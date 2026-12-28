import { plugin } from "bun";
import { describe, expect, test } from "bun:test";
import { readdirSync } from "node:fs";
import { readFile } from "node:fs/promises";
import type { Component } from "svelte";
import { compile, compileModule } from "svelte/compiler";
import { render } from "svelte/server";
import { SSR_FIXTURES } from "./ssr-fixtures.ts";

// Svelte's SSR compiler, mirroring the Vite SSR build's `generate: "server"`
// output. `.svelte.ts` modules (stores, settings) need their runes compiled
// too; TypeScript is stripped first because compileModule parses JavaScript.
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

const COMPONENTS = readdirSync(new URL("../../src/lib/components/", import.meta.url))
  .filter((file) => file.endsWith(".svelte"))
  .map((file) => file.slice(0, -".svelte".length))
  .sort();

const WRAPPERS: { module: string; covers: string[] }[] = [
  {
    module: "./fixtures/SsrMenuFixture.svelte",
    covers: [
      "Menu",
      "MenuContent",
      "MenuItem",
      "MenuRadioGroup",
      "MenuRadioItem",
      "MenuSeparator",
      "MenuTrigger",
    ],
  },
  {
    module: "./fixtures/SsrTableFixture.svelte",
    covers: ["Table", "TableHeaderCell"],
  },
];
const WRAPPED = new Set(WRAPPERS.flatMap((wrapper) => wrapper.covers));

function renderFailure(error: unknown): string {
  if (!(error instanceof Error)) return String(error);
  const offending = (error.stack ?? "")
    .split("\n")
    .find((line) => line.includes("src/lib") || line.includes("tests/unit"));
  return offending ? `${error.message}\n${offending.trim()}` : error.message;
}

function renderComponent(
  component: Component<Record<string, unknown>>,
  props: Record<string, unknown>,
): string {
  return render(component, { props }).body;
}

describe("Svelte SSR smoke", () => {
  test("every component has an SSR fixture or a wrapper fixture", () => {
    const covered = new Set([...Object.keys(SSR_FIXTURES), ...WRAPPED]);
    const missing = COMPONENTS.filter((name) => !covered.has(name));
    const extra = [...covered].filter((name) => !COMPONENTS.includes(name));
    expect({ missing, extra }).toEqual({ missing: [], extra: [] });
  });

  for (const name of COMPONENTS) {
    if (WRAPPED.has(name)) continue;
    test(`${name} renders on the server`, async () => {
      const fixture = SSR_FIXTURES[name];
      expect(fixture).toBeDefined();
      if (!fixture) return;
      try {
        const module = (await import(`../../src/lib/components/${name}.svelte`)) as {
          default: Component<Record<string, unknown>>;
        };
        const props = (await fixture.props?.()) ?? {};
        const body = renderComponent(module.default, props);
        expect(typeof body).toBe("string");
        if (fixture.clientOnly) {
          // Client-only components are expected to render an empty or shell
          // element here; their real output mounts in the browser.
          expect(body).not.toContain("undefined");
        }
      } catch (error) {
        throw new Error(`${name}: ${renderFailure(error)}`);
      }
    });
  }

  for (const wrapper of WRAPPERS) {
    test(`${wrapper.covers.join(", ")} render on the server`, async () => {
      try {
        const module = (await import(wrapper.module)) as {
          default: Component<Record<string, unknown>>;
        };
        const body = renderComponent(module.default, {});
        expect(body.length).toBeGreaterThan(0);
      } catch (error) {
        throw new Error(`${wrapper.covers.join(", ")}: ${renderFailure(error)}`);
      }
    });
  }
});
