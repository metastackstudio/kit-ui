import type { PreviewComponentMeta } from "../../types";

export default {
  title: "LoadError",
  description:
    "The message for a pane or page whose content failed to load. It replaces the content with a warning icon, what failed, the error code, a blue Try again button, and Copy details, which copies the code and message for a\u2026",
  docs: "components/load-error.md",
  scenarios: {
    default: {
      title: "Overview",
      description: "Live preview for LoadError.",
      interactive: true,
    },
  },
} satisfies PreviewComponentMeta;
