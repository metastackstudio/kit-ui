import type { Component } from "svelte";

/** Metadata for one live preview scenario. */
export interface PreviewScenarioMeta {
  /** Short heading shown in the preview gallery / index. */
  title: string;
  /** One-line description of what the scenario demonstrates. */
  description?: string;
  /** Static preview: rendered once, no interaction expected. */
  interactive?: boolean;
  /** Browser-only preview: reserve a placeholder and mount on the client. */
  ssr?: boolean;
  /** Reserved height for an `ssr: false` placeholder, e.g. "320px". */
  placeholderHeight?: string;
  /** Fill the host box edge to edge instead of sitting inside its default padding. */
  flush?: boolean;
}

/** Metadata for one component's scenario directory. */
export interface PreviewComponentMeta {
  title: string;
  description?: string;
  /** Documentation page path (without docs/), for index links. */
  docs?: string;
  scenarios: Record<string, PreviewScenarioMeta>;
}

/** Lazy import contract of `scenarios/<component>/index.ts`. */
export interface PreviewScenarioModule {
  meta: PreviewComponentMeta;
  scenarios: Record<string, Component<Record<string, never>>>;
  /** Raw scenario source for displayed code samples later. */
  sources?: Record<string, string>;
}
