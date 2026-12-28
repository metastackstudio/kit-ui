import type { PreviewComponentMeta } from "../../types";

export default {
  title: "DiffViewer & PierreDiffViewer",
  description:
    "Reusable multi-file diff viewer shell for reviewing code and documentation changes across apps:",
  docs: "components/diff-viewer.md",
  scenarios: {
    default: {
      title: "Overview",
      description: "Live preview for DiffViewer & PierreDiffViewer.",
      interactive: true,
      ssr: false,
      flush: true,
      placeholderHeight: "360px",
    },
  },
} satisfies PreviewComponentMeta;
