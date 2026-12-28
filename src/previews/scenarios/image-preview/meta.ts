import type { PreviewComponentMeta } from "../../types";

export default {
  title: "ImagePreview",
  description:
    "Image file preview panel: a contain-fit image centered on a checkerboard backdrop, with click-to-expand into MediaViewer and a built-in failure state. Extracted from Forge's diff rich preview (.diff-image-preview).",
  docs: "components/image-preview.md",
  scenarios: {
    default: {
      title: "Overview",
      description: "Live preview for ImagePreview.",
      interactive: true,
    },
  },
} satisfies PreviewComponentMeta;
