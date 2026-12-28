import type { Component } from "svelte";
import busy from "./busy.svelte";
import icons from "./icons.svelte";
import meta from "./meta";
import busySource from "./busy.svelte?raw";
import iconsSource from "./icons.svelte?raw";
import variantsSource from "./variants.svelte?raw";
import variants from "./variants.svelte";

export { meta };

export const scenarios: Record<keyof typeof meta.scenarios, Component<Record<string, never>>> = {
  variants,
  icons,
  busy,
};

export const sources: Record<keyof typeof meta.scenarios, string> = {
  variants: variantsSource,
  icons: iconsSource,
  busy: busySource,
};
