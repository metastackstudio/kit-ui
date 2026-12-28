import type { PreviewComponentMeta } from "../../types";

export default {
  title: "MetricCard",
  description:
    "Dashboard metric surface with a deliberate vertical hierarchy. Use it when a small summary needs a label, a prominent value, supporting detail, and quiet source metadata without compressing them into one header line.",
  docs: "components/metric-card.md",
  scenarios: {
    default: {
      title: "Overview",
      description: "Live preview for MetricCard.",
      interactive: false,
    },
  },
} satisfies PreviewComponentMeta;
