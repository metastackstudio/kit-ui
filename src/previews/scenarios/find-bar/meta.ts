import type { PreviewComponentMeta } from "../../types";

export default {
  title: "FindBar",
  description:
    'In-content find bar (the Cmd-F strip): search input, "N of M" counter, previous/next arrows, and a close button. Ported from agentsview\'s SessionFindBar, decoupled from its search store \u2014 the bar owns only the input and\u2026',
  docs: "components/find-bar.md",
  scenarios: {
    default: {
      title: "Overview",
      description: "Live preview for FindBar.",
      interactive: true,
    },
  },
} satisfies PreviewComponentMeta;
