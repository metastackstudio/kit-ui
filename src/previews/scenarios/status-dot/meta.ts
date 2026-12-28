import type { PreviewComponentMeta } from "../../types";

export default {
  title: "StatusDot",
  description:
    "Tiny presence/status indicator for session lists and tables. Extracted from agentsview and decoupled from its session store \u2014 you pass the computed status.",
  docs: "components/status-dot.md",
  scenarios: {
    default: {
      title: "Overview",
      description: "Live preview for StatusDot.",
      interactive: false,
    },
  },
} satisfies PreviewComponentMeta;
