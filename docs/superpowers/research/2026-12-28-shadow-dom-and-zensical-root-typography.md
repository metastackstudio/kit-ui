# Shadow-DOM compatibility and Zensical root typography

Date: 2026-12-28

Inputs: built docs site from `bun run build:vercel` (`dist/docs/`), Chromium
(Playwright), Svelte server-render audit (`7fwx`), and source reads in
`src/lib/`.

## Summary

- Zensical's default theme sets a **125% root font size** (`20px` at the
  default 16px browser size) below `100em` (1600px), **137.5%** (`22px`) from
  `100em`, and **150%** (`24px`) from `125em` (2000px). Light and dark schemes
  have the same root size.
- `rem` inside a shadow root still resolves against the document root, so
  shadow DOM does not isolate kit's rem tokens. Without a fix, kit type and
  controls would render 25%/37.5%/50% larger than the demo gallery.
- Recommended fix: generated host-level token overrides in the shared
  `previews.css` using per-breakpoint scale factors
  (`0.8`, `0.7272727`, `0.6666667`), applied with `calc()` to the rem-based
  type/control tokens. Raw `rem` layout literals in a handful of components
  remain a documented residual; convert them to `calc(N * var(--kit-rem-unit,
  1rem))` only if pixel parity for those boxes is required.
- Shadow DOM breaks a finite set of light-DOM assumptions: `document.activeElement`,
  document/window event target retargeting, `document.querySelector`/`getElementById`,
  `document.elementFromPoint`, and scroll events not crossing the shadow
  boundary. Add a small `shadow-dom.ts` helper module and update the affected
  components/utilities in `nfq5`. Body portals (`ImagePreview`/`MediaViewer`)
  need `previews.css` and kit tokens available at the document level.

## Part 1: Zensical root font size measurements

Command used to measure: serve `dist/docs` with
`python3 -m http.server --directory dist/docs` and evaluate
`getComputedStyle(document.documentElement).fontSize` in Playwright Chromium
at each viewport width (with both `colorScheme: "light"` and `"dark"`).

| Viewport width       | `html` computed font-size | Source rule                                       |
| -------------------- | ------------------------- | ------------------------------------------------- |
| 390, 768, 1280, 1599 | `20px`                    | `html { font-size: 125% }`                        |
| 1600, 1999           | `22px`                    | `@media screen and (min-width: 100em)` → `137.5%` |
| 2000                 | `24px`                    | `@media screen and (min-width: 125em)` → `150%`   |

- Light and dark schemes produce identical `html` sizes; only colors differ.
- Zensical puts the chosen palette on `<body data-md-color-scheme="...">` (not
  `<html>`). The scaffold currently configures a single `slate` palette in
  `zensical.toml`, so there is no light/dark toggle yet. `9b8v` should switch
  to two `[[project.theme.palette]]` entries (`default` + `slate` with toggle
  icons/names) and sync kit's `.dark` class from the body scheme attribute.
- Built output is `dist/docs/`; serve it with
  `python3 -m http.server --directory dist/docs` after
  `bun run docs:build`.

### Shadow-DOM browser behavior confirmed

A Chromium probe against a shadow root confirmed:

- Focused inner button: `document.activeElement` is the shadow **host**;
  `shadowRoot.activeElement` is the inner button.
- `focusin`/`mousedown` listeners on `document` see `event.target === host`,
  while `event.composedPath()[0]` is the inner element.
- `document.elementFromPoint(x, y)` returns the shadow **host**;
  `shadowRoot.elementFromPoint(x, y)` returns the inner element (needed by
  `backdropCloses` hit testing).
- Scroll events inside a shadow root do **not** reach `document` or `window`
  listeners (even with capture); a listener on the shadow root itself receives
  them.

## Part 2: Effect on kit-ui tokens and root-size decision

`theme.css` defines type and control heights in `rem`:

| Token                 | Desktop value        | 16px root | Zensical 20px | Zensical 22px | Zensical 24px |
| --------------------- | -------------------- | --------- | ------------- | ------------- | ------------- |
| `--font-size-2xs`     | `0.625rem`           | 10px      | 12.5px        | 13.75px       | 15px          |
| `--font-size-xs`      | `0.6875rem`          | 11px      | 13.75px       | 15.125px      | 16.5px        |
| `--font-size-sm`      | `0.75rem`            | 12px      | 15px          | 16.5px        | 18px          |
| `--font-size-md`      | `0.8125rem`          | 13px      | 16.25px       | 17.875px      | 19.5px        |
| `--font-size-lg`      | `0.875rem`           | 14px      | 17.5px        | 19.25px       | 21px          |
| `--font-size-xl`      | `1.125rem`           | 18px      | 22.5px        | 24.75px       | 27px          |
| `--font-size-2xl`     | `1.5rem`             | 24px      | 30px          | 33px          | 36px          |
| `--control-height-sm` | `max(24px, 1.5rem)`  | 24px      | 30px          | 33px          | 36px          |
| `--control-height`    | `max(28px, 1.75rem)` | 28px      | 35px          | 38.5px        | 42px          |
| `--control-height-lg` | `max(36px, 2.25rem)` | 36px      | 45px          | 49.5px        | 54px          |

Touch tokens (`@media (hover: none) and (pointer: coarse)` / `.kit-type-touch`)
are also `rem`: `2xs..2xl` = `0.75, 0.875, 0.9375, 1, 1.0625, 1.25, 1.75rem`
(12/14/15/16/17/20/28px at a 16px root; 15/17.5/18.75/20/21.25/25/35px at
Zensical's 20px root). Spacing tokens (`--space-*`, card/row padding, radii)
are already `px` and unaffected.

Direct `rem` literals outside the token block also scale:

- `AppSidebar.svelte`: `15rem`, `1rem`, `3.5rem`, `min(18rem, 85vw)`,
  `6.75rem`, `2.25rem`, `12rem`; JS `rootFontSize()` reads
  `getComputedStyle(document.documentElement).fontSize` for default/max/rail
  widths.
- `DayLane.svelte` `16rem`; `ImageDiff.svelte` `28rem` / `40rem` container
  query; `ListEnd.svelte` `2.5rem` / `40rem`; `MetricCard.svelte` `10rem` /
  `9rem`; `StructuredList.svelte` `6rem`; `VideoPlayer.svelte` container
  queries `32rem` / `22.5rem` / `5.5rem`.

### Recommendation for `9b8v`

Use **generated host-level token overrides** in the shared preview stylesheet.
Shadow DOM inheritance means a `:host` override on the preview host wins over
the inherited `:root` tokens for everything in that shadow tree, without
changing the docs site or library tokens globally.

Generate a `:host` block in `src/previews/previews.css` (or a generated
`src/previews/root-scale.css` imported by it; Vite emits the final hashed
`previews.css` under the docs assets and links it inside each shadow root):

```css
:host {
  --kit-docs-rem-scale: 0.8;
  --font-size-2xs: calc(0.625rem * var(--kit-docs-rem-scale));
  --font-size-xs: calc(0.6875rem * var(--kit-docs-rem-scale));
  --font-size-sm: calc(0.75rem * var(--kit-docs-rem-scale));
  --font-size-md: calc(0.8125rem * var(--kit-docs-rem-scale));
  --font-size-lg: calc(0.875rem * var(--kit-docs-rem-scale));
  --font-size-xl: calc(1.125rem * var(--kit-docs-rem-scale));
  --font-size-2xl: calc(1.5rem * var(--kit-docs-rem-scale));
  --font-size-root: var(--font-size-md);
  --control-height-sm: max(24px, calc(1.5rem * var(--kit-docs-rem-scale)));
  --control-height: max(28px, calc(1.75rem * var(--kit-docs-rem-scale)));
  --control-height-lg: max(36px, calc(2.25rem * var(--kit-docs-rem-scale)));
}
@media screen and (min-width: 100em) {
  :host {
    --kit-docs-rem-scale: 0.7272727; /* 16 / 22 */
  }
}
@media screen and (min-width: 125em) {
  :host {
    --kit-docs-rem-scale: 0.6666667; /* 16 / 24 */
  }
}
@media (hover: none) and (pointer: coarse) {
  :host {
    --font-size-2xs: calc(0.75rem * var(--kit-docs-rem-scale));
    --font-size-xs: calc(0.875rem * var(--kit-docs-rem-scale));
    --font-size-sm: calc(0.9375rem * var(--kit-docs-rem-scale));
    --font-size-md: calc(1rem * var(--kit-docs-rem-scale));
    --font-size-lg: calc(1.0625rem * var(--kit-docs-rem-scale));
    --font-size-xl: calc(1.25rem * var(--kit-docs-rem-scale));
    --font-size-2xl: calc(1.75rem * var(--kit-docs-rem-scale));
  }
}
```

This keeps user font-size preferences working (at a 20px user default, root is
25px and the scaled tokens still equal a 20px kit root) and matches the demo
at 16px. `9b8v` should also copy `--kit-docs-rem-scale`/token overrides to the
document-level portal container if body portals need the same 16px-equivalent
look, or accept docs-root scaling for the full-screen MediaViewer portal.

Residual: the direct `rem` literals listed above (and `AppSidebar` JS width
math) will still follow `html` unless changed. Recommended follow-up (only if
needed for visual parity): introduce `--kit-rem-unit: 1rem` in `theme.css` and
replace those literals with `calc(N * var(--kit-rem-unit, 1rem))`, setting
`--kit-rem-unit: calc(1rem * var(--kit-docs-rem-scale))` on `:host` and having
`AppSidebar` measure a probe or read the host scale. Not required to fix the
type scale or control heights.

Not recommended: changing Zensical's global `html { font-size }` to 16px. It
also scales Zensical's own rem-based layout (`.md-typeset` uses `rem`) and
would make the docs theme smaller/wrong across all pages.

## Part 3: Shadow-DOM sweep findings

### Proposed shared helpers (`src/lib/utils/shadow-dom.ts`)

- `rootOf(node): Document | ShadowRoot` — `getRootNode()` narrowed to
  document/shadow root.
- `eventOrigin(event): Node | null` — first `Node` in `event.composedPath()`
  (fallback `event.target`). For document/window listeners where `event.target`
  is the shadow host. Already the pattern used by `utils/shortcuts.ts`.
- `eventPathContains(event, node): boolean` — `event.composedPath().includes(node)`
  for outside-dismiss checks across shadow boundaries.
- `composedContains(ancestor, descendant): boolean` — descendant containment
  crossing shadow hosts (needed where `Node.contains` sees only one tree).
- `composedParentElement(node): Element | null` — `parentElement` or the
  shadow host when the parent is a ShadowRoot.
- `deepActiveElement(root = document): Element | null` — walk
  `activeElement` → `shadowRoot.activeElement` through nested open shadow
  roots.
- `elementFromPointDeep(x, y, root = document): Element | null` — descend
  through open shadow roots from document or a ShadowRoot hit test.
- `addComposedScrollListener(element, handler): () => void` — attach capture
  `scroll` to `window` and each ancestor ShadowRoot of `element`; returns
  cleanup. Scroll events do not cross shadow boundaries.

### Classified sites

Legend: **fix** = implement with helpers in `nfq5`; **verify** = no known
light-DOM assumption, cover in shadow browser tests; **defer** = low-risk edge
with rationale; **harmless** = light-DOM-only usage that is fine in shadow.

| Site                                                                                                                                                                                          | Classification        | Finding / fix                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `utils/popover.ts` `dismissable`                                                                                                                                                              | **fix**               | document `mousedown` sees retargeted host; `owners().some(el.contains(target))` fails → dismisses on clicks inside the popover. Use `eventPathContains(event, owner)` / `eventOrigin`.                                                                                                                                                                                                                                                                                                                                                                                                        |
| `utils/popover.ts` `autoReposition`                                                                                                                                                           | **fix**               | window `scroll` capture does not see inner shadow scrollers. Use `addComposedScrollListener` on an observed element; ResizeObserver works unchanged.                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| `utils/overlay.ts` `backdropCloses`                                                                                                                                                           | **fix**               | `releaseTarget` uses `document.elementFromPoint` → returns host instead of backdrop/panel; release never matches. Use `elementFromPointDeep(x, y, rootOf(backdrop))` and `eventOrigin` fallback. Pointerdown/click listeners on backdrop itself see the real target.                                                                                                                                                                                                                                                                                                                          |
| `utils/overlay.ts` `escapeLayer`                                                                                                                                                              | **fix**               | nested layer ordering uses `element.contains(other.element)`; use `composedContains` when an outer layer wraps a shadow host. Document keydown works (key events composed).                                                                                                                                                                                                                                                                                                                                                                                                                   |
| `utils/focus-trap.ts` module listeners (`focusin`/`pointerdown`/`keydown`)                                                                                                                    | **fix**               | document `focusin`/`pointerdown` targets are retargeted hosts. Use `eventOrigin` for `focusedFrom`/`lastPressed`; track previous focused origin so cross-shadow trigger→surface focus is remembered.                                                                                                                                                                                                                                                                                                                                                                                          |
| `utils/focus-trap.ts` `focusTrigger`, `focusIsLost`, `restoreFocus`, `trapFocus`, wrap checks                                                                                                 | **fix**               | `document.activeElement` returns host; `surface.contains(document.activeElement)` false in shadow; pointer-restore trigger lost. Use `deepActiveElement`, `composedContains`; handle "focus is lost" (body/host with no active inner) carefully.                                                                                                                                                                                                                                                                                                                                              |
| `utils/focus-trap.ts` `isShown`, `pathTo`, `nearestStop`                                                                                                                                      | **fix**               | `parentElement` walk stops at shadow root; hidden host ancestors and triggers removed inside shadow can miss. Use `composedParentElement`/root-scoped scope queries (`rootOf(surface)`).                                                                                                                                                                                                                                                                                                                                                                                                      |
| `components/Menu.svelte` focus nav                                                                                                                                                            | **fix**               | arrow/typeahead navigation compares `item.element() === document.activeElement` → never matches; use `deepActiveElement()`.                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| `components/MenuContent.svelte` `leaveMenu`                                                                                                                                                   | **fix**               | `document.querySelector('[aria-controls=...]')` and `document.querySelectorAll(TABBABLE_SELECTOR)` cannot see elements inside shadow root. Scope queries to `rootOf(element)` (or use context trigger element) and walk root scope.                                                                                                                                                                                                                                                                                                                                                           |
| `components/MenuContent.svelte` `dismissOnOutsideScroll`                                                                                                                                      | **fix**               | window scroll listener misses inner shadow scroll and target is retargeted; use `addComposedScrollListener` + `eventOrigin`/`composedContains`.                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| `components/FilterDropdown.svelte` `openSubmenu`/`handleSelect`                                                                                                                               | **fix**               | `document.activeElement` checks fail in shadow; use `deepActiveElement`. `dismissable`/`autoReposition` fixed via utils.                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| `components/AdaptiveActionGrid.svelte` `setMode` / close effect                                                                                                                               | **fix**               | `document.activeElement` checks fail; use `deepActiveElement`. `oninvalidcapture` listener is in the same shadow root and sees real targets. `ancestorObserver` stops at shadow root: **defer** (ResizeObserver on host plus document fonts covers preview resizing; host class/style changes are rare).                                                                                                                                                                                                                                                                                      |
| `components/AppSidebar.svelte` `rescueFocus`/`drawerClosed`/`keyPressed`                                                                                                                      | **fix**               | `document.activeElement` checks fail; use `deepActiveElement`. `isEditable(event.target)` on the window keydown sees the shadow host, so `mod+b` fires while typing inside a shadow input; use `eventOrigin(event)`. `focusLeft` listener is local root and fine.                                                                                                                                                                                                                                                                                                                             |
| `components/AppSidebar.svelte` `scrolled` listener                                                                                                                                            | **fix**               | window scroll misses shadow-internal panel scroller and retargets target; use `addComposedScrollListener` + `eventOrigin`/`composedContains`.                                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| `components/Calendar.svelte` `keepFocus` and activeElement effects                                                                                                                            | **fix**               | focus retention after month/year drill-down and grid active-element checks use `document.activeElement`; use `deepActiveElement` + `composedContains` (inside same root, contains works with deep element).                                                                                                                                                                                                                                                                                                                                                                                   |
| `components/FolderBrowser.svelte` focus effects                                                                                                                                               | **fix**               | `hadFocus`/`active` checks use `document.activeElement`; use `deepActiveElement`.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| `components/CommandPalette.svelte` option scroll                                                                                                                                              | **fix**               | `document.getElementById` misses IDs in shadow root; use `rootOf(listEl)`/`listEl.querySelector` by id (or `rootOf(paletteEl)`). `trapFocus` fixed via focus-trap.                                                                                                                                                                                                                                                                                                                                                                                                                            |
| `components/SelectDropdown.svelte` option scroll                                                                                                                                              | **fix**               | three `document.getElementById` calls fail in shadow; use `rootOf(listEl).getElementById` / `listEl.querySelector`. `dismissable`/`autoReposition` via utils; `focusout` listener is local root so fine.                                                                                                                                                                                                                                                                                                                                                                                      |
| `components/Typeahead.svelte` marked-row scroll                                                                                                                                               | **fix**               | `document.getElementById` fails in shadow; use `rootOf(listEl)`/`containerEl` query. `autoReposition`/shadow scroll via utils; local focusout/relatedTarget fine.                                                                                                                                                                                                                                                                                                                                                                                                                             |
| `utils/list-position.ts` `keepListPosition`                                                                                                                                                   | **fix**               | document scroll listener misses shadow scroll and `event.target.contains(node)` is retargeted/one-tree. Use `addComposedScrollListener(node, ...)` + `eventOrigin`/`composedContains`. `scrollerOf` stops at shadow root: **defer** (preview host has no scroll ancestor outside; page scroll falls back to document).                                                                                                                                                                                                                                                                        |
| `components/PierreFileDiff.svelte` activeElement reads                                                                                                                                        | **fix**               | nested shadow root: `document.activeElement` is preview/pierre host; restoreKeyboardPlace, restoreAnnotationFocus/AfterMicrotask, annotation wrapper focus order all fail. Use `deepActiveElement` (walks both shadow roots) and composed focus checks. `closestFromEvent` already uses `composedPath` (good model). Internal shadow root queries are local and fine.                                                                                                                                                                                                                         |
| `utils/clipboard.ts` fallback focus restore                                                                                                                                                   | **fix**               | `document.activeElement` is host; restore focus to deep active element after temporary textarea. Clipboard API path unaffected; `copy-selection` works (window.getSelection returns real anchor inside shadow in Chromium).                                                                                                                                                                                                                                                                                                                                                                   |
| `utils/media-gallery.ts` gallery collection & portal                                                                                                                                          | **fix/verify**        | `collectMediaViewerGallery` queries `origin.ownerDocument` and misses sibling items inside the same shadow root; scope to `rootOf(origin)` (plus document-level items if wanted). `openMediaViewerGallery` mounts `MediaViewer` at `document.body`: works but needs `previews.css` (component/scoped CSS) and kit tokens/document CSS available in the document; tokens on `<html>` already inherit, but shadow-linked previews.css does not style the body portal. Add document-level previews CSS (or a portal wrapper with host tokens) and test ImagePreview open/close from shadow root. |
| `components/AppSidebar.svelte` `rootFontSize()`                                                                                                                                               | **note**              | Reads `document.documentElement` font size; with the root-scale decision CSS tokens are corrected but JS sidebar widths remain root-scaled (documented residual above).                                                                                                                                                                                                                                                                                                                                                                                                                       |
| `utils/overlay-scrollbars.ts`                                                                                                                                                                 | **verify**            | Tracks mount inside host/viewport; drag listeners use pointer capture and don't inspect retargeted targets; MutationObserver/ResizeObserver are root-local. No code change expected; add shadow test for hover/thumb drag/scroll.                                                                                                                                                                                                                                                                                                                                                             |
| `components/Tooltip.svelte`                                                                                                                                                                   | **verify**            | Trigger/popover listeners are inside the same shadow root; document keydown Escape works (composed). Only shared `autoReposition` scroll-root behavior needs verification.                                                                                                                                                                                                                                                                                                                                                                                                                    |
| `components/Tabs.svelte`, `DayLane.svelte`, `MentionTextarea.svelte`, `VirtualList.svelte`, `VirtualTable.svelte`, `Table.svelte`, `SelectDropdown`/`Typeahead` focusout, `Disclosure.svelte` | **verify**            | Handlers live on the component's own root/tree and see real targets; `relatedTarget` checks are within the same tree. Verify in shadow fixture; `scrollerOf` shadow-ancestor edge is deferred.                                                                                                                                                                                                                                                                                                                                                                                                |
| `components/DiffViewer.svelte` `document.querySelectorAll('[aria-modal=true], dialog[open]')`                                                                                                 | **defer**             | Shortcut gating cannot see a modal inside another shadow root; only affects DiffViewer keyboard shortcuts when a modal is open in preview; low risk, revisit if interactive DiffViewer scenarios are enabled.                                                                                                                                                                                                                                                                                                                                                                                 |
| `components/Modal.svelte`, `DetailDrawer.svelte`, `ShortcutSheet.svelte`, `CommandPalette.svelte` trap/backdrop                                                                               | **fix via utils**     | They depend on `focus-trap`/`overlay` fixes; their own markup is root-local.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| `stores/theme.svelte.ts`, `utils/shortcuts.ts`, `utils/held-key.ts`, `utils/markdown*.ts`, `mermaid`                                                                                          | **harmless / verify** | Theme store intentionally targets document root; shortcuts already use `composedPath()[0]`; markdown/mermaid post-processors operate on passed root and read document theme classes. Verify markdown/mermaid client-only scenarios render inside shadow root.                                                                                                                                                                                                                                                                                                                                 |

### Browser-test fixture scope for `nfq5`

Add a test-only page/fixture that mounts representative scenarios inside open
shadow roots (with `previews.css` linked) and drives them with Playwright:
Menu (open, arrow nav, Escape, outside click, Tab leave), SelectDropdown +
FilterDropdown (outside click, submenu, focus restore), Modal +
DetailDrawer (`trapFocus` initial/Tab wrap/Escape/backdrop/focus restore),
Tooltip (hover/focus/Escape), CommandPalette (open, search/arrow, Escape),
DatePicker/Calendar (open, month drill-down keeps focus, pick, Escape),
AppSidebar/AdaptiveActionGrid (flyout, shortcut not firing in input,
collapse/focus), overlay scrollbars/scroll list position/PierreFileDiff
(scroll, drag, nested focus), and ImagePreview -> MediaViewer body portal with
document-level CSS.

## Scope recommendation

All items marked **fix** fit in `nfq5` as one ticket: one helper module plus
targeted edits in ~15 files and one shadow-root browser fixture/spec. If the
ticket grows during review, split into (1) helpers + overlay/popover/focus-trap

- menu/select/typeahead/command palette/calendar/sidebar/adaptive/grid list
  fixes, and (2) shadow browser fixture/coverage, but no split is required now.
  Deferred items are low-risk for the docs preview host and are listed above
  with rationale.
