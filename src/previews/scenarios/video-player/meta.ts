import type { PreviewComponentMeta } from "../../types";

export default {
  title: "VideoPlayer",
  description: "Live previews for VideoPlayer.",
  docs: "components/video-player.md",
  scenarios: {
    default: {
      title: "Overview",
      description: "Live preview for VideoPlayer.",
      interactive: true,
      ssr: false,
      placeholderHeight: "260px",
    },
  },
} satisfies PreviewComponentMeta;
