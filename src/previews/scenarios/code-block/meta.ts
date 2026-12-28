import type { PreviewComponentMeta } from "../../types";

export default {
  title: "CodeBlock + Markdown",
  description:
    "Three pieces that compose: a markdown pipeline (utils/markdown \u2014 marked \u2192 shiki \u2192 DOMPurify), a CodeBlock component for standalone code, and a Markdown component that renders a whole document. Consolidated from Forge's\u2026",
  docs: "components/code-block.md",
  scenarios: {
    default: {
      title: "CodeBlock",
      description: "A TypeScript code card with line numbers.",
      interactive: true,
    },
    markdown: {
      title: "Markdown",
      description: "Sanitized GFM rendered through the markdown pipeline.",
      interactive: false,
      ssr: false,
      placeholderHeight: "160px",
    },
  },
} satisfies PreviewComponentMeta;
