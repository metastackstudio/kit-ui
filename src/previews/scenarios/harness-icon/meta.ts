import type { PreviewComponentMeta } from "../../types";

export default {
  title: "HarnessIcon",
  description:
    "HarnessIcon renders the glyph of a coding-agent harness (Claude, Codex via the OpenAI mark, Gemini, \u2026) as a square, monochrome icon. The artwork is bundled into the component so an icon never costs an extra asset\u2026",
  docs: "components/harness-icon.md",
  scenarios: {
    default: {
      title: "Overview",
      description: "Live preview for HarnessIcon.",
      interactive: false,
    },
  },
} satisfies PreviewComponentMeta;
