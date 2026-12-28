import type { PreviewComponentMeta } from "../../types";

export default {
  title: "DiffStats",
  description:
    "The +N \u2212M added/removed line counts, tabular-nums in the mono font, with compact formatting past 1k (+12.3k). From Forge.",
  docs: "components/diff-stats.md",
  scenarios: {
    default: {
      title: "Overview",
      description: "Live preview for DiffStats.",
      interactive: false,
    },
  },
} satisfies PreviewComponentMeta;
