import type { PreviewComponentMeta } from "../../types";

export default {
  title: "Button",
  description:
    "Action button with semantic tone \u00d7 visual-weight surface \u00d7 size variants. Extracted from Forge's ActionButton.",
  docs: "components/button.md",
  scenarios: {
    variants: {
      title: "Tones and surfaces",
      description: "Primary, secondary, and destructive buttons in one row.",
      interactive: true,
    },
    icons: {
      title: "Leading icon",
      description: "A button with an icon in its leading slot.",
      interactive: false,
    },
    busy: {
      title: "Busy state",
      description: "Click Refresh to run a short simulated request.",
      interactive: true,
    },
  },
} satisfies PreviewComponentMeta;
