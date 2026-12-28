import type { PreviewComponentMeta } from "../../types";

export default {
  title: "BottomDock",
  description:
    "Controlled inline bottom panel for detail, log, terminal, and review surfaces. Unlike DetailDrawer, it occupies layout space and does not render an overlay, trap focus, lock body scrolling, or listen for Escape.",
  docs: "components/bottom-dock.md",
  scenarios: {
    default: {
      title: "Overview",
      description: "Live preview for BottomDock.",
      interactive: true,
    },
  },
} satisfies PreviewComponentMeta;
