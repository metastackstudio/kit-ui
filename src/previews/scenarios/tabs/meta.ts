import type { PreviewComponentMeta } from "../../types";

export default {
  title: "Tabs",
  description:
    'A tab list for switching between views of one subject, such as a pull request\'s conversation, commits, and files. Forge hand-rolls this as role="tablist" markup in its detail views and repo browser.',
  docs: "components/tabs.md",
  scenarios: {
    default: {
      title: "Overview",
      description: "Live preview for Tabs.",
      interactive: true,
    },
  },
} satisfies PreviewComponentMeta;
