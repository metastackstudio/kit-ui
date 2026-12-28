import type { PreviewComponentMeta } from "../../types";

export default {
  title: "Tooltip",
  description:
    "Hover/focus tooltip with rich-content support, generalized from Forge's diff-summary popover on the PR page. The bubble centers on its trigger with a small gap, flips above when there's no room below, and shifts\u2026",
  docs: "components/tooltip.md",
  scenarios: {
    default: {
      title: "Overview",
      description: "Live preview for Tooltip.",
      interactive: true,
    },
  },
} satisfies PreviewComponentMeta;
