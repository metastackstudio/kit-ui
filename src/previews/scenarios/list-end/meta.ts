import type { PreviewComponentMeta } from "../../types";

export default {
  title: "ListEnd and loading on scroll",
  description:
    "ListEnd watches the end of a list and requests the next batch half a scroll box ahead of view; inside a VirtualTable, as soon as the end row is rendered, which is within overscan rows of view. It shows a spinner while\u2026",
  docs: "components/list-end.md",
  scenarios: {
    default: {
      title: "Overview",
      description: "Live preview for ListEnd and loading on scroll.",
      interactive: true,
    },
  },
} satisfies PreviewComponentMeta;
