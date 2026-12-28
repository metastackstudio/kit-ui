import type { PreviewComponentMeta } from "../../types";

export default {
  title: "CommandPalette + keyboard shortcuts",
  description:
    "Two pieces that compose: a shortcut system (combo parsing, platform mod resolution, scope stacking) and a CommandPalette overlay driven by app-provided commands. Either is usable without the other.",
  docs: "components/command-palette.md",
  scenarios: {
    default: {
      title: "Overview",
      description: "Live preview for CommandPalette + keyboard shortcuts.",
      interactive: true,
    },
  },
} satisfies PreviewComponentMeta;
