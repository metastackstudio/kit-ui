import type { PreviewComponentMeta } from "../../types";

export default {
  title: "VirtualTable",
  description:
    "A Table for long row sets. Only the rows on screen, plus overscan rows on each side, are in the DOM; spacer rows stand in for the rest, so the scrollbar still measures the whole table. Use it when a table can grow past\u2026",
  docs: "components/virtual-table.md",
  scenarios: {
    default: {
      title: "Overview",
      description: "Live preview for VirtualTable.",
      interactive: true,
      ssr: false,
      placeholderHeight: "260px",
    },
  },
} satisfies PreviewComponentMeta;
