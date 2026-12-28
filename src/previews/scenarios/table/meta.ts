import type { PreviewComponentMeta } from "../../types";

export default {
  title: "Table + TableHeaderCell + TableSort",
  description:
    "Data-table primitives consolidating Forge's JobTable and agentsview's SessionsTable header patterns: Table is the shell (scroll wrapper, sticky header, zebra striping, row hover); TableHeaderCell is a header cell with a\u2026",
  docs: "components/table.md",
  scenarios: {
    default: {
      title: "Overview",
      description: "Live preview for Table + TableHeaderCell + TableSort.",
      interactive: true,
    },
  },
} satisfies PreviewComponentMeta;
