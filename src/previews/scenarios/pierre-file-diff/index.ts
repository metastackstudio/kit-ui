import type { Component } from "svelte";
import type { PreviewRuntimeMeta } from "../../types";
import defaultScenario from "./default.svelte";
import defaultSource from "./default.svelte?raw";

export const meta = {
  scenarios: {
    default: { ssr: false, placeholderHeight: "260px", flush: true },
  },
} satisfies PreviewRuntimeMeta;

export const scenarios: Record<string, Component<Record<string, never>>> = {
  default: defaultScenario,
};

export const sources: Record<string, string> = {
  default: defaultSource,
};
