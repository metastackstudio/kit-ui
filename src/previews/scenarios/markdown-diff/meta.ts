import type { PreviewComponentMeta } from "../../types";

export default {
  title: "MarkdownDiff",
  description:
    "DOM-level Markdown rich diff component and utilities (markdown-diff, markdown-rich-preview). Renders unified inline diffs or aligned side-by-side split views over rendered Markdown blocks, preserving list and table\u2026",
  docs: "components/markdown-diff.md",
  scenarios: {
    default: {
      title: "Overview",
      description: "Live preview for MarkdownDiff.",
      interactive: true,
      ssr: false,
      placeholderHeight: "180px",
    },
  },
} satisfies PreviewComponentMeta;
