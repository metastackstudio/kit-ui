import type { PreviewComponentMeta } from "../../types";

export default {
  title: "MediaViewer",
  description:
    "The expanded view for images, videos, Mermaid diagrams, and other static content. It opens as a full-viewport modal: the panel is 90% of the viewport width and height, with no pixel cap. The content can be dragged to\u2026",
  docs: "components/media-viewer.md",
  scenarios: {
    default: {
      title: "Overview",
      description: "Live preview for MediaViewer.",
      interactive: true,
    },
  },
} satisfies PreviewComponentMeta;
