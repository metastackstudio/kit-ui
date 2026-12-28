import { createRawSnippet, type Snippet } from "svelte";

export interface SsrFixture {
  /** Build fresh props for one render (snippets and arrays are mutable). */
  props?: () => Record<string, unknown> | Promise<Record<string, unknown>>;
  /** Why this component cannot produce meaningful static HTML on the server. */
  clientOnly?: string;
}

const noop = (): void => {};

function snippet(html: string): Snippet {
  return createRawSnippet(() => ({ render: () => html }));
}

const patch = "@@ -1 +1 @@\n-old\n+new\n";

const diffFile = {
  path: "src/a.ts",
  status: "modified",
  patch,
};

const rangeFile = {
  path: "src/b.ts",
  status: "added",
  patch: "@@ -0,0 +1 @@\n+export const value = 1;\n",
};

/** Per-component SSR fixtures: every file under src/lib/components must be
 * listed here or covered by a wrapper fixture in ssr-smoke.test.ts. */
export const SSR_FIXTURES: Record<string, SsrFixture> = {
  Accordion: {
    props: () => ({
      exclusive: true,
      children: snippet('<details open name="ssr"><summary>Item</summary><p>Body</p></details>'),
    }),
  },
  AdaptiveActionGrid: {
    props: () => ({
      items: [
        { id: "save", content: snippet("Save") },
        { id: "cancel", content: snippet("Cancel") },
      ],
      ariaLabel: "Actions",
    }),
  },
  AppSidebar: {
    props: async () => {
      const { default: InboxIcon } = await import("@lucide/svelte/icons/inbox");
      return {
        groups: [
          {
            label: "Workspace",
            sections: [
              {
                id: "reports",
                label: "Reports",
                href: "/reports",
                icon: InboxIcon,
                viewRuns: [
                  {
                    heading: null,
                    views: [{ id: "overview", label: "Overview", href: "/reports/overview" }],
                  },
                ],
              },
            ],
          },
        ],
        location: { section: "reports", view: "overview" },
        page: "/reports/overview",
        storageKey: "kit-ui-ssr-sidebar",
        brand: snippet("Acme"),
        narrowBar: snippet("Reports"),
        footer: snippet("Footer"),
      };
    },
  },
  Avatar: { props: () => ({ name: "Ada Lovelace" }) },
  BottomDock: {
    props: () => ({
      open: true,
      onclose: noop,
      ariaLabel: "Output",
      header: snippet("Output"),
      children: snippet("<p>Log line</p>"),
      footer: snippet("Footer"),
    }),
  },
  Button: {
    props: () => ({
      label: "Save",
      tone: "info",
      surface: "solid",
      children: snippet('<span aria-hidden="true">+</span>'),
    }),
  },
  Calendar: {
    props: () => ({
      month: "2026-12-01",
      selected: { from: "2026-12-10", to: "2026-12-12" },
      onpick: noop,
      activity: { "2026-12-10": 2 },
      matches: (date: string) => date === "2026-12-11",
    }),
  },
  Card: {
    props: () => ({
      level: "raised",
      eyebrow: "Note",
      title: "Card title",
      meta: "now",
      actions: snippet("Action"),
      children: snippet("<p>Body</p>"),
      footer: snippet("Footer"),
    }),
  },
  Checkbox: { props: () => ({ checked: true, label: "Accept terms" }) },
  Chip: { props: () => ({ tone: "success", dot: true, children: snippet("Done") }) },
  ChipStack: {
    props: () => ({
      items: ["a", "b", "c", "d"],
      maxVisible: 2,
      chip: snippet('<span class="kit-chip">item</span>'),
    }),
  },
  CodeBlock: {
    props: () => ({
      code: "const answer = 42;",
      language: "ts",
      title: "example.ts",
      lineNumbers: true,
      wrapToggle: true,
    }),
  },
  CollapsibleSidebar: {
    props: () => ({
      sidebar: snippet("<nav>Sidebar</nav>"),
      children: snippet("<main>Main</main>"),
      hasMain: true,
    }),
  },
  ColorInput: {
    props: () => ({
      value: "#1d4ed8",
      swatches: [{ value: "#1d4ed8", label: "Blue" }],
      onchange: noop,
      ariaLabel: "Color",
    }),
  },
  ColorLabel: { props: () => ({ name: "Blue", color: "#1d4ed8" }) },
  CommandPalette: {
    props: () => ({
      open: true,
      commands: [
        { id: "save", label: "Save file", section: "File" },
        { id: "open", label: "Open file", section: "File" },
      ],
      onrun: noop,
    }),
  },
  CommentCard: {
    props: () => ({
      typeLabel: "Comment",
      author: "Ada",
      time: "just now",
      children: snippet("<p>Hello</p>"),
      actions: snippet("Reply"),
    }),
  },
  CopyButton: { props: () => ({ text: "secret", ariaLabel: "Copy text" }) },
  CopyCommand: { props: () => ({ command: ["npm install", "npm run dev"], label: "Install" }) },
  CopyValue: { props: () => ({ value: "abc123", label: "Hash" }) },
  DatePicker: { props: () => ({ value: "2026-12-28", onchange: noop, ariaLabel: "Date" }) },
  DateRangePicker: {
    props: () => ({
      selection: { mode: "relative", days: 7 },
      onSelect: noop,
      textEntry: true,
    }),
  },
  DateTextField: {
    props: () => ({
      value: "2026-12-01",
      placeholder: "YYYY-MM-DD",
      ariaLabel: "Start date",
      summary: "Start",
      invalid: false,
      oninput: noop,
      onsubmit: noop,
    }),
  },
  DayLane: {
    props: () => ({
      items: [
        { id: "a", startMinute: 540, endMinute: 600, tone: "info" },
        { id: "b", dateOnly: true },
      ],
      dayMinutes: 1440,
      dayKey: "2026-12-28",
      ariaLabel: "Day",
      item: snippet("<div>Item</div>"),
    }),
  },
  DetailDrawer: {
    props: () => ({
      title: "Details",
      onclose: noop,
      children: snippet("<p>Body</p>"),
      footer: snippet("Footer"),
    }),
  },
  DiffStats: { props: () => ({ additions: 3, deletions: 1 }) },
  DiffViewer: {
    props: () => ({
      files: [diffFile, rangeFile],
      selectedPath: diffFile.path,
    }),
    clientOnly:
      "its meaningful diff body and rendered-markdown mode need DOM/@pierre/diffs; only the surrounding chrome renders on the server",
  },
  Disclosure: {
    props: () => ({
      title: "Details",
      id: "details",
      open: true,
      children: snippet("<p>Content</p>"),
    }),
  },
  EmptyState: {
    props: () => ({
      title: "Nothing here",
      description: "Try again",
      icon: snippet("<span>Icon</span>"),
      children: snippet("<button>Action</button>"),
    }),
  },
  FilterDropdown: {
    props: () => ({
      label: "Filters",
      sections: [
        {
          title: "Status",
          items: [{ id: "open", label: "Open", active: true, onSelect: noop }],
        },
      ],
    }),
  },
  FindBar: {
    props: () => ({
      query: "needle",
      matchCount: 3,
      currentIndex: 0,
      resultsComplete: true,
    }),
  },
  FitStages: {
    props: () => ({
      stages: [snippet("Stage one"), snippet("Stage two")],
      stage: 0,
    }),
  },
  FlashBanner: { props: () => ({}) },
  FolderBrowser: {
    props: () => ({
      path: "/Users/ada",
      parent: "/Users",
      folders: [{ name: "docs", path: "/Users/ada/docs" }],
      onnavigate: noop,
      text: "/Users/ada",
    }),
  },
  FormField: {
    props: () => ({ field: { id: "name", label: "Name", value: "Ada" } }),
  },
  HarnessIcon: { props: () => ({ harness: "claude" }) },
  IconButton: {
    props: () => ({ ariaLabel: "Close", children: snippet("<span>X</span>") }),
  },
  ImageDiff: {
    props: () => ({
      before: { src: "/before.png", alt: "Before", label: "Before" },
      after: { src: "/after.png", alt: "After", label: "After" },
    }),
  },
  ImagePreview: { props: () => ({ src: "/image.png", alt: "Preview" }) },
  KbdBadge: { props: () => ({ keys: ["Meta", "K"] }) },
  ListEnd: {
    props: () => ({
      rows: { loading: true, problem: null, retry: noop },
      idle: false,
      more: true,
      label: "items",
      onmore: noop,
    }),
  },
  LoadError: {
    props: () => ({
      title: "Failed to load",
      code: 500,
      message: "Server error",
      onretry: noop,
    }),
  },
  Markdown: {
    props: () => ({ source: "# Title\n\nHello **world**" }),
    clientOnly: "renders asynchronously in an effect via DOMPurify (needs a DOM)",
  },
  MarkdownDiff: {
    props: () => ({ source: { before: "# A\n\nold", after: "# A\n\nnew" } }),
    clientOnly: "builds its HTML diff with DOM APIs (document/template)",
  },
  MediaViewer: {
    props: () => ({
      items: [{ kind: "image", src: "/image.png", alt: "Preview" }],
      onclose: noop,
    }),
  },
  MentionTextarea: {
    props: () => ({
      value: "Hello @",
      search: () => [{ id: "ada", insert: "ada", label: "Ada" }],
      ariaLabel: "Comment",
    }),
  },
  MetricCard: { props: () => ({ label: "Sessions", value: "42" }) },
  Modal: {
    props: () => ({
      title: "Dialog",
      onclose: noop,
      children: snippet("<p>Content</p>"),
      footer: snippet("Footer"),
    }),
  },
  Notice: {
    props: () => ({
      tone: "info",
      title: "Heads up",
      message: "Something happened",
      actionLabel: "Dismiss",
      onaction: noop,
    }),
  },
  NumberInput: {
    props: () => ({
      value: 42,
      min: 0,
      max: 100,
      step: 1,
      ariaLabel: "Count",
      prefix: snippet("$"),
      suffix: snippet("ms"),
    }),
  },
  PageFrame: {
    props: () => ({
      title: "Sign in",
      description: "Welcome",
      children: snippet("<form>Form</form>"),
      footer: snippet("Footer"),
    }),
  },
  PageHeader: {
    props: () => ({
      title: "Sessions",
      description: "All sessions",
      before: snippet("Back"),
      trailing: snippet("Chip"),
      actions: snippet("<button>New</button>"),
    }),
  },
  PierreDiffViewer: {
    props: () => ({
      files: [diffFile, rangeFile],
      selectedPath: diffFile.path,
    }),
    clientOnly:
      "same client-only @pierre/diffs body as DiffViewer; previews should render a placeholder",
  },
  PierreFileDiff: {
    props: () => ({ file: diffFile }),
    clientOnly:
      "@pierre/diffs renders into the host in an effect after mount; the server output is only the loading shell",
  },
  ProviderBrandMark: { props: () => ({ provider: "google", label: "Google" }) },
  ProviderButton: { props: () => ({ provider: "google", label: "Continue with Google" }) },
  RadioGroup: {
    props: () => ({
      options: [
        { value: "a", label: "Alpha" },
        { value: "b", label: "Beta" },
      ],
      legend: "Pick one",
      value: "a",
    }),
  },
  RefreshControl: { props: () => ({ lastUpdatedAt: 0, onRefresh: noop }) },
  ScrollBox: {
    props: () => ({ label: "List", children: snippet("<div>Content</div>") }),
  },
  SearchByMeaningHint: { props: () => ({ onturnon: noop }) },
  SearchByMeaningRow: {
    props: () => ({
      state: { kind: "off", downloadBytes: 42_000_000, host: "localhost" },
      itemNoun: "notes",
      onturnon: noop,
      onusebuiltin: noop,
    }),
  },
  SearchInput: { props: () => ({ value: "query", placeholder: "Search" }) },
  SegmentedControl: {
    props: () => ({
      options: [
        { value: "all", label: "All" },
        { value: "open", label: "Open" },
      ],
      value: "all",
      onchange: noop,
    }),
  },
  SelectDropdown: {
    props: () => ({
      value: "a",
      options: [{ value: "a", label: "Alpha" }],
      onchange: noop,
    }),
  },
  SettingsLayout: {
    props: () => ({
      categories: [{ id: "general", label: "General", summary: "General settings" }],
      panel: snippet("<div>Panel</div>"),
    }),
  },
  SettingsSection: {
    props: () => ({
      title: "Appearance",
      description: "Look and feel",
      children: snippet("<div>Row</div>"),
    }),
  },
  ShortcutSheet: {
    props: () => ({
      groups: [{ title: "General", items: [{ label: "Save", keys: ["⌘", "S"] }] }],
      onclose: noop,
    }),
  },
  SidebarToggle: { props: () => ({ state: "collapsed", label: "sidebar" }) },
  Spinner: { props: () => ({ label: "Loading" }) },
  SplitResizeHandle: {
    props: () => ({
      ariaLabel: "Resize sidebar",
      ariaValueMin: 0,
      ariaValueMax: 100,
      ariaValueNow: 50,
    }),
  },
  StatusBar: {
    props: () => ({
      left: snippet("Ready"),
      center: snippet("Middle"),
      right: snippet("Right"),
    }),
  },
  StatusDot: { props: () => ({ status: "working", label: "Working" }) },
  StructuredList: {
    props: () => ({
      ariaLabel: "Sessions",
      primaryLabel: "Name",
      children: snippet('<div role="listitem">Row</div>'),
    }),
  },
  StructuredListRow: {
    props: () => ({
      primary: snippet("Row"),
      secondary: snippet("Meta"),
      description: snippet("Description"),
      status: snippet("Open"),
      detail: snippet("Detail"),
      ariaLabel: "Expand row",
    }),
  },
  Tabs: {
    props: () => ({
      tabs: [
        { id: "a", label: "Alpha" },
        { id: "b", label: "Beta" },
      ],
      value: "a",
      children: snippet("<div>Panel</div>"),
    }),
  },
  TextInput: { props: () => ({ value: "hello", placeholder: "Name", ariaLabel: "Name" }) },
  ThemePicker: { props: () => ({ value: "quiet", onchange: noop }) },
  ThemeToggle: { props: () => ({}) },
  Timeline: { props: () => ({ children: snippet("<li>Event</li>") }) },
  TimelineItem: { props: () => ({ tone: "info", children: snippet("<p>Event</p>") }) },
  Toggle: { props: () => ({ checked: true, label: "Enabled", onchange: noop }) },
  Tooltip: {
    props: () => ({ text: "Help", children: snippet("<button>Hover</button>") }),
  },
  TopBar: {
    props: () => ({
      tabs: [
        { id: "overview", label: "Overview" },
        { id: "settings", label: "Settings" },
      ],
      active: "overview",
      left: snippet("Brand"),
      right: snippet("Actions"),
    }),
  },
  Typeahead: {
    props: () => ({
      options: [
        { name: "alpha", label: "Alpha" },
        { name: "beta", label: "Beta" },
      ],
      value: "alpha",
      fallbackLabel: "Choose an option",
      placeholder: "Search",
      onselect: noop,
    }),
  },
  VideoPlayer: {
    props: () => ({ label: "Demo video", src: "/demo.mp4", duration: 60 }),
    clientOnly:
      "statically imports @videojs/html custom-element definitions; server HTML has unupgraded elements and playback is browser-only",
  },
  VirtualList: {
    props: () => ({
      items: [
        { id: "a", label: "Alpha" },
        { id: "b", label: "Beta" },
      ],
      ariaLabel: "Items",
      row: snippet("<div>Row</div>"),
      itemHeight: 32,
      height: "200px",
    }),
  },
  VirtualTable: {
    props: () => ({
      items: [
        { id: "a", label: "Alpha" },
        { id: "b", label: "Beta" },
      ],
      header: snippet("<th>Name</th>"),
      row: snippet("<tr><td>Alpha</td></tr>"),
      "aria-label": "Items",
      estimateRowHeight: 32,
    }),
  },
};
