import type { PreviewComponentMeta } from "../../types";

export default {
  title: "SegmentedControl",
  description:
    'Inline value selector (the "All / PRs / Issues" pattern Forge repeated as segmented-control/seg-btn markup in ActivityFeed, ActivitySettings, and the repo browser). Radio-group semantics: arrow keys move the selection\u2026',
  docs: "components/segmented-control.md",
  scenarios: {
    default: {
      title: "Overview",
      description: "Live preview for SegmentedControl.",
      interactive: true,
    },
  },
} satisfies PreviewComponentMeta;
