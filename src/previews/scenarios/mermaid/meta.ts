import type { PreviewComponentMeta } from "../../types";

export default {
  title: "Mermaid diagrams",
  description: "Opt-in Mermaid rendering for markdown documents.",
  docs: "components/mermaid.md",
  scenarios: {
    default: {
      title: "Flowchart",
      description: "A mermaid fence rendered through the markdown pipeline.",
      interactive: true,
      ssr: false,
      placeholderHeight: "240px",
    },
  },
} satisfies PreviewComponentMeta;
