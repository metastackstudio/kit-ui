import type { PreviewComponentMeta } from "../../types";

export default {
  title: "ThemePicker",
  description:
    "Cards for choosing a named theme. Each card previews the theme's ground, surface, text, and action color in the current mode, above its name. By default the picker offers the workspace family and writes the choice to\u2026",
  docs: "components/theme-picker.md",
  scenarios: {
    default: {
      title: "Overview",
      description: "Live preview for ThemePicker.",
      interactive: true,
    },
  },
} satisfies PreviewComponentMeta;
