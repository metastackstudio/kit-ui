import type { PreviewComponentMeta } from "../../types";

export default {
  title: "StructuredList",
  description:
    "StructuredList presents dense, comparable records in a card surface. Use it when rows share a stable primary, secondary, description, and status anatomy but may need expandable supporting detail.",
  docs: "components/structured-list.md",
  scenarios: {
    default: {
      title: "Overview",
      description: "Live preview for StructuredList.",
      interactive: true,
    },
  },
} satisfies PreviewComponentMeta;
