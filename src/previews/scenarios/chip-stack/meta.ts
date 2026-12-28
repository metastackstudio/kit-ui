import type { PreviewComponentMeta } from "../../types";

export default {
  title: "ChipStack",
  description:
    'Collapsing row for chips, badges, or small buttons: items past maxVisible fold behind a "+N" expander chip that toggles them open. Formalizes the ad-hoc slice(0, n) truncation Forge\'s compact label rows and mobile views\u2026',
  docs: "components/chip-stack.md",
  scenarios: {
    default: {
      title: "Overview",
      description: "Live preview for ChipStack.",
      interactive: true,
    },
  },
} satisfies PreviewComponentMeta;
