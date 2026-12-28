import type { PreviewComponentMeta } from "../../types";

export default {
  title: "PierreFileDiff (@kenn-io/kit-ui/pierre-diff)",
  description:
    "Source/code diff viewer backed by @pierre/diffs. Extracted from Forge's PierreFileDiff.svelte and decoupled from Forge's runtime, store, and review-thread services so multiple frontends can share one implementation.",
  docs: "components/pierre-file-diff.md",
  scenarios: {
    default: {
      title: "Overview",
      description: "Live preview for PierreFileDiff (@kenn-io/kit-ui/pierre-diff).",
      interactive: true,
      ssr: false,
      flush: true,
      placeholderHeight: "260px",
    },
  },
} satisfies PreviewComponentMeta;
