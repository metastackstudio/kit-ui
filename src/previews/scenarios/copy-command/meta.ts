import type { PreviewComponentMeta } from "../../types";

export default {
  title: "CopyCommand",
  description:
    "Shell commands, one per row. Trailing whitespace is removed before display and copy, except for a space escaped by an odd number of backslashes. Clicking a row copies its command immediately; a check stays on that row\u2026",
  docs: "components/copy-command.md",
  scenarios: {
    default: {
      title: "Overview",
      description: "Live preview for CopyCommand.",
      interactive: true,
    },
  },
} satisfies PreviewComponentMeta;
