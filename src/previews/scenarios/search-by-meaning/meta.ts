import type { PreviewComponentMeta } from "../../types";

export default {
  title: "Search by meaning",
  description:
    "SearchByMeaningRow shows search setup in Settings. SearchByMeaningHint offers the same Turn on action under keyword-only results. Apps map kit's search setup status to the row's state prop and handle both callbacks.",
  docs: "components/search-by-meaning.md",
  scenarios: {
    default: {
      title: "Overview",
      description: "Live preview for Search by meaning.",
      interactive: true,
    },
  },
} satisfies PreviewComponentMeta;
