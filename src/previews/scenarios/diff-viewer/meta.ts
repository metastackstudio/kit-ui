import type { PreviewComponentMeta } from "../../types";

export default {
  title: "DiffViewer & PierreDiffViewer",
  description: "Live previews for DiffViewer & PierreDiffViewer.",
  docs: "components/diff-viewer.md",
  scenarios: {
    default: {
      title: "Overview",
      description: "Live preview for DiffViewer & PierreDiffViewer.",
      interactive: true,
      ssr: false,
      placeholderHeight: "360px",
    },
  },
} satisfies PreviewComponentMeta;
