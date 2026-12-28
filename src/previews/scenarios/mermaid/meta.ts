import type { PreviewComponentMeta } from "../../types";

export default {
  title: "Mermaid diagrams",
  description:
    'Opt-in mermaid rendering for markdown documents, consolidated from Forge\'s frontend. Two pieces that layer on the markdown pipeline: a codeFence interceptor that turns mermaid fences into <pre class="mermaid"> blocks\u2026',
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
