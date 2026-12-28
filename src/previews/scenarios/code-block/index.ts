import type { Component } from "svelte";
import defaultScenario from "./default.svelte";
import defaultSource from "./default.svelte?raw";
import markdownScenario from "./markdown.svelte";
import markdownSource from "./markdown.svelte?raw";
import meta from "./meta";

export { meta };

export const scenarios: Record<keyof typeof meta.scenarios, Component<Record<string, never>>> = {
  default: defaultScenario,
  markdown: markdownScenario,
};

export const sources: Record<keyof typeof meta.scenarios, string> = {
  default: defaultSource,
  markdown: markdownSource,
};
