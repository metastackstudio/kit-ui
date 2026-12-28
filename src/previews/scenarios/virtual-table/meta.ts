import type { PreviewComponentMeta } from "../../types";

export default {
  title: "VirtualTable",
  description: "Live previews for VirtualTable.",
  docs: "components/virtual-table.md",
  scenarios: {
    default: {
      title: "Overview",
      description: "Live preview for VirtualTable.",
      interactive: true,
      ssr: false,
      placeholderHeight: "260px",
    },
  },
} satisfies PreviewComponentMeta;
