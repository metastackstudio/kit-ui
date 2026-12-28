import type { PreviewComponentMeta } from "../../types";

export default {
  title: "CodeBlock + Markdown",
  description: "Syntax-highlighted code blocks and the markdown pipeline.",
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
