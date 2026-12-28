import type { PreviewComponentMeta } from "../../types";

export default {
  title: "SplitResizeHandle",
  description:
    "Keyboard-accessible pane divider from Forge. It owns no layout; it reports deltas along the active axis and the panes apply and clamp them. The default horizontal orientation is for side-by-side panes; use vertical for\u2026",
  docs: "components/split-resize-handle.md",
  scenarios: {
    default: {
      title: "Overview",
      description: "Live preview for SplitResizeHandle.",
      interactive: true,
    },
  },
} satisfies PreviewComponentMeta;
