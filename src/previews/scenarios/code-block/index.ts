import type { Component } from "svelte";
import type { PreviewRuntimeMeta } from "../../types";
import defaultScenario from "./default.svelte";
import defaultSource from "./default.svelte?raw";
import markdownScenario from "./markdown.svelte";
import markdownSource from "./markdown.svelte?raw";

export const meta = {
  scenarios: {
    markdown: { ssr: false, placeholderHeight: "160px" },
  },
} satisfies PreviewRuntimeMeta;

export const scenarios: Record<string, Component<Record<string, never>>> = {
  default: defaultScenario,
  markdown: markdownScenario,
};

export const sources: Record<string, string> = {
  default: defaultSource,
  markdown: markdownSource,
};
