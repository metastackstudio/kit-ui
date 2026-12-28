import type { PreviewComponentMeta } from "../../types";

export default {
  title: "DetailDrawer",
  description:
    'Right-side slide-in detail panel over a dimmed overlay \u2014 the "click a row, inspect the item" pattern. Ported from Forge\'s DetailDrawer, genericized: content comes in via snippets instead of hard-wired detail views.',
  docs: "components/detail-drawer.md",
  scenarios: {
    default: {
      title: "Overview",
      description: "Live preview for DetailDrawer.",
      interactive: true,
    },
  },
} satisfies PreviewComponentMeta;
