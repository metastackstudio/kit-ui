import type { PreviewComponentMeta } from "../../types";

export default {
  title: "FolderBrowser",
  description:
    "Browse folders inside an app's dialog. The app loads folders, owns the current path and editable text, and passes load errors back so the browser shows them in its list, with an optional Retry.",
  docs: "components/folder-browser.md",
  scenarios: {
    default: {
      title: "Overview",
      description: "Live preview for FolderBrowser.",
      interactive: true,
    },
  },
} satisfies PreviewComponentMeta;
