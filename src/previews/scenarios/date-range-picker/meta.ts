import type { PreviewComponentMeta } from "../../types";

export default {
  title: "DateRangePicker",
  description:
    'Date-range trigger + popover with three tabs: Relative (rolling "last N days" pills), Calendar (a day/week/month period picked on an embedded Calendar month grid \u2014 clicking a day selects the day/ISO week/month\u2026',
  docs: "components/date-range-picker.md",
  scenarios: {
    default: {
      title: "Overview",
      description: "Live preview for DateRangePicker.",
      interactive: true,
    },
  },
} satisfies PreviewComponentMeta;
