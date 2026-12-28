import type { PreviewComponentMeta } from "../../types";

export default {
  title: "CollapsibleSidebar + SidebarToggle",
  description:
    "Sidebar-plus-main layout from Forge: resizable via a SplitResizeHandle divider, collapsible to a thin strip with an expand toggle. The parent owns the collapse state and the persisted width.",
  docs: "components/collapsible-sidebar.md",
  scenarios: {
    default: {
      title: "Overview",
      description: "Live preview for CollapsibleSidebar + SidebarToggle.",
      interactive: true,
    },
  },
} satisfies PreviewComponentMeta;
