import type { PreviewComponentMeta } from "../../types";

export default {
  title: "MentionTextarea",
  description:
    "Textarea with inline mention autocomplete: typing the trigger character at a word boundary opens a menu anchored under the field, the text between the trigger and the caret is handed to an app-provided search function\u2026",
  docs: "components/mention-textarea.md",
  scenarios: {
    default: {
      title: "Overview",
      description: "Live preview for MentionTextarea.",
      interactive: true,
    },
  },
} satisfies PreviewComponentMeta;
