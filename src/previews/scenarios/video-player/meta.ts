import type { PreviewComponentMeta } from "../../types";

export default {
  title: "VideoPlayer",
  description:
    "A video player with its own control bar: play, mute, volume, the time, a seek bar, playback speed, an expand control, and full screen. The expand control opens the video in MediaViewer, which pages through the page's\u2026",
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
