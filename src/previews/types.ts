import type { Component } from "svelte";

/** Editorial metadata for one live preview scenario, stored in docs front matter. */
export interface PreviewScenarioEditorialMeta {
  /** Short heading shown in the preview gallery / index. */
  title: string;
  /** One-line description of what the scenario demonstrates. */
  description?: string;
  /** Static preview: rendered once, no interaction expected. */
  interactive?: boolean;
}

/** Build/runtime settings for one live preview scenario, exported from its scenario index.ts. */
export interface PreviewScenarioRuntimeMeta {
  /** Browser-only preview: reserve a placeholder and mount on the client. */
  ssr?: boolean;
  /** Reserved height for an `ssr: false` placeholder, e.g. "320px". */
  placeholderHeight?: string;
  /** Fill the host box edge to edge instead of sitting inside its default padding. */
  flush?: boolean;
}

/** Merged metadata for one resolved scenario. */
export interface PreviewScenarioMeta
  extends PreviewScenarioEditorialMeta, PreviewScenarioRuntimeMeta {}

/** The `preview:` block of docs/components/<slug>.md front matter. */
export interface PreviewComponentFrontMatter {
  title: string;
  description?: string;
  scenarios: Record<string, PreviewScenarioEditorialMeta>;
}

/** Component metadata after loading its docs page. */
export interface PreviewComponentMeta extends PreviewComponentFrontMatter {
  /** Documentation page path (without docs/), derived from the file name. */
  docs: string;
}

/** Optional `meta` export of scenarios/<component>/index.ts. */
export interface PreviewRuntimeMeta {
  scenarios?: Record<string, PreviewScenarioRuntimeMeta>;
}

/** Lazy import contract of `scenarios/<component>/index.ts`. */
export interface PreviewScenarioModule {
  meta?: PreviewRuntimeMeta;
  scenarios: Record<string, Component<Record<string, never>>>;
  /** Raw scenario source for displayed code samples later. */
  sources?: Record<string, string>;
}
