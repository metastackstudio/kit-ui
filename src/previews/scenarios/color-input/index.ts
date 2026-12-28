import type { Component } from "svelte";
import defaultScenario from "./default.svelte";
import defaultSource from "./default.svelte?raw";

export const scenarios: Record<string, Component<Record<string, never>>> = {
  default: defaultScenario,
};

export const sources: Record<string, string> = {
  default: defaultSource,
};
