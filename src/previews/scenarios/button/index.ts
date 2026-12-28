import type { Component } from "svelte";
import busy from "./busy.svelte";
import icons from "./icons.svelte";
import busySource from "./busy.svelte?raw";
import iconsSource from "./icons.svelte?raw";
import variantsSource from "./variants.svelte?raw";
import variants from "./variants.svelte";

export const scenarios: Record<string, Component<Record<string, never>>> = {
  variants,
  icons,
  busy,
};

export const sources: Record<string, string> = {
  variants: variantsSource,
  icons: iconsSource,
  busy: busySource,
};
