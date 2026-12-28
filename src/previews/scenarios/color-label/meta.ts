import type { PreviewComponentMeta } from "../../types";

export default {
  title: "ColorLabel",
  description:
    "Pill label with an arbitrary hex background (GitHub-label style) that picks dark or white text by WCAG contrast ratio. Extracted from Forge's GitHubLabels, reduced to a single label \u2014 compose rows with ChipStack.",
  docs: "components/color-label.md",
  scenarios: {
    default: {
      title: "Overview",
      description: "Live preview for ColorLabel.",
      interactive: false,
    },
  },
} satisfies PreviewComponentMeta;
