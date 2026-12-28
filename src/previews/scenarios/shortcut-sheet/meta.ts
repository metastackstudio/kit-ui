import type { PreviewComponentMeta } from "../../types";

export default {
  title: "ShortcutSheet",
  description:
    "A help dialog listing an app's keyboard shortcuts. It extends Modal with a search box and a two-column list: each group has a plain heading, each action sits on the left, and its keys (KbdBadge) on the right. Typing in\u2026",
  docs: "components/shortcut-sheet.md",
  scenarios: {
    default: {
      title: "Overview",
      description: "Live preview for ShortcutSheet.",
      interactive: true,
    },
  },
} satisfies PreviewComponentMeta;
