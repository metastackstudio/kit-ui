import type { PreviewComponentMeta } from "../../types";

export default {
  title: "KbdBadge",
  description:
    "Keyboard-shortcut badge. Hidden automatically on touch devices (@media (pointer: coarse)). Simplified from Forge's keyspec-bound version \u2014 it takes plain glyph strings.",
  docs: "components/kbd-badge.md",
  scenarios: {
    default: {
      title: "Overview",
      description: "Live preview for KbdBadge.",
      interactive: false,
    },
  },
} satisfies PreviewComponentMeta;
