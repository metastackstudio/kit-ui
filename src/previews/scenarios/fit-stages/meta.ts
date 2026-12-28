import type { PreviewComponentMeta } from "../../types";

export default {
  title: "FitStages",
  description:
    "Generic multi-breakpoint wrapper: give it renderings of the same control at decreasing widths (richest first, most compact last) and it shows the first one that fits \u2014 by measurement, not media queries. Every stage\u2026",
  docs: "components/fit-stages.md",
  scenarios: {
    default: {
      title: "Overview",
      description: "Live preview for FitStages.",
      interactive: true,
    },
  },
} satisfies PreviewComponentMeta;
