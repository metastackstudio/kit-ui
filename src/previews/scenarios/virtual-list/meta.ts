import type { PreviewComponentMeta } from "../../types";

export default {
  title: "VirtualList",
  description: "Live previews for VirtualList.",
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
