import type { PreviewComponentMeta } from "../../types";

export default {
  title: "VirtualList",
  description:
    "Windowed list for long datasets (sessions, log lines, table rows): only the visible slice plus overscan rows exist in the DOM. Fixed row height is the fast path; omit itemHeight for variable-height rows, which are\u2026",
  docs: "components/virtual-list.md",
  scenarios: {
    default: {
      title: "Overview",
      description: "Live preview for VirtualList.",
      interactive: true,
      ssr: false,
      placeholderHeight: "260px",
    },
  },
} satisfies PreviewComponentMeta;
