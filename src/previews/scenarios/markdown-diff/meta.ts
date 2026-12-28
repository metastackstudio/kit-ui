import type { PreviewComponentMeta } from "../../types";

export default {
  title: "MarkdownDiff",
  description: "Live previews for MarkdownDiff.",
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
