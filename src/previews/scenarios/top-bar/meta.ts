import type { PreviewComponentMeta } from "../../types";

export default {
  title: "TopBar",
  description:
    "App header bar: reserved left/right regions, an optional centered search slot, and primary-nav tab buttons that auto-collapse into a SelectDropdown by measurement \u2014 a hidden probe always renders the full tab row, and\u2026",
  docs: "components/top-bar.md",
  scenarios: {
    default: {
      title: "Overview",
      description: "Live preview for TopBar.",
      interactive: false,
    },
  },
} satisfies PreviewComponentMeta;
