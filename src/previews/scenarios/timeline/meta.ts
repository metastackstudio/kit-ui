import type { PreviewComponentMeta } from "../../types";

export default {
  title: "Timeline, TimelineItem, CommentCard",
  description:
    "The presentational compound behind PR/issue conversation views (Forge's EventTimeline anatomy, extracted): Timeline is the list, TimelineItem draws the rail \u2014 a 10px toned dot punched out of a 2px connector by a halo of\u2026",
  docs: "components/timeline.md",
  scenarios: {
    default: {
      title: "Overview",
      description: "Live preview for Timeline, TimelineItem, CommentCard.",
      interactive: false,
    },
  },
} satisfies PreviewComponentMeta;
