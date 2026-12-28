import type { PreviewComponentMeta } from "../../types";

export default {
  title: "ImageDiff",
  description:
    "GitHub-style visual diff viewer for comparing a before image against an after image across four modes: 2-up, Swipe, Onion skin, and Difference.",
  docs: "components/image-diff.md",
  scenarios: {
    default: {
      title: "Overview",
      description: "Live preview for ImageDiff.",
      interactive: true,
    },
  },
} satisfies PreviewComponentMeta;
