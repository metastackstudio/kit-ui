import type { PreviewComponentMeta } from "../../types";

export default {
  title: "Toggle",
  description:
    'The on/off switch from Forge\'s diff toolbar, consolidated: a 36\u00d720 track with a 16px knob on a 2px inset and 16px of travel, accent-blue when on. Built on a real <input type="checkbox" role="switch"> so it carries form\u2026',
  docs: "components/toggle.md",
  scenarios: {
    default: {
      title: "Overview",
      description: "Live preview for Toggle.",
      interactive: true,
    },
  },
} satisfies PreviewComponentMeta;
