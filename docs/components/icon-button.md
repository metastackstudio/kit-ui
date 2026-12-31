# IconButton

Square button for a lone icon. The ghost surface suits toolbars and headers;
the outlined surface suits row actions. An accessible name is required.

```svelte
<script lang="ts">
  import { IconButton } from "@kenn-io/kit-ui";
  import RefreshCwIcon from "@lucide/svelte/icons/refresh-cw";
</script>

<IconButton ariaLabel="Sync" onclick={sync}>
  <RefreshCwIcon size="14" strokeWidth="2" aria-hidden="true" />
</IconButton>
```

## Props

| Prop               | Type                                                             | Default                    | Notes                                                                                                                                                            |
| ------------------ | ---------------------------------------------------------------- | -------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `ariaLabel`        | `string`                                                         | required                   | Accessible name; also the native `title` unless overridden                                                                                                       |
| `title`            | `string`                                                         | `ariaLabel`                | Native title — **mouse-hover only** (no keyboard/touch affordance). Wrap in [Tooltip](tooltip.md) or use visible text when the icon's meaning isn't conventional |
| `size`             | `"sm" \| "md"`                                                   | `"md"`                     | 24px / 28px square (a size-13/14 icon fits both)                                                                                                                 |
| `surface`          | `"ghost" \| "outline"`                                           | `"ghost"`                  | Use `outline` with `md` size for row actions                                                                                                                     |
| `tone`             | `"neutral" \| "success" \| "danger" \| "info" \| "workflow"`     | `"neutral"`                | Accent applied on hover + pressed; rest state stays muted                                                                                                        |
| `busy`             | `boolean`                                                        | `false`                    | Keeps focus and blocks repeat activation while showing a decorative spinner                                                                                      |
| `busyLabel`        | `string`                                                         | `ariaLabel + ", working…"` | Busy accessible name; include the original action name, e.g. `Refresh, refreshing…`                                                                              |
| `disabled`         | `boolean`                                                        | `false`                    | Ignored while `busy` is set so the focused action stays focusable                                                                                                |
| `ariaDisabled`     | `boolean`                                                        | `false`                    | Renders `aria-disabled="true"`, remains focusable, and suppresses click and keyboard activation                                                                  |
| `ariaExpanded`     | `boolean`                                                        | —                          | Expanded state for menu/popover triggers                                                                                                                         |
| `ariaHaspopup`     | `"menu" \| "listbox" \| "dialog" \| "grid" \| "tree" \| boolean` | —                          | Popup kind for menu/popover triggers                                                                                                                             |
| `ariaControls`     | `string`                                                         | —                          | id of the controlled element (pairs with `ariaExpanded`)                                                                                                         |
| `ariaKeyshortcuts` | `string`                                                         | —                          | The shortcut that also runs the action, in `aria-keyshortcuts` form such as `Meta+B`                                                                             |
| `ariaPressed`      | `boolean`                                                        | —                          | For toggles; `true` renders the inset pressed look                                                                                                               |
| `type`             | `"button" \| "submit" \| "reset"`                                | `"button"`                 |                                                                                                                                                                  |
| `onclick`          | `(event: MouseEvent) => void`                                    | —                          |                                                                                                                                                                  |
| `children`         | `Snippet`                                                        | required                   | The icon (mark it `aria-hidden="true"`)                                                                                                                          |
| `class`            | `string`                                                         | `""`                       |                                                                                                                                                                  |

## Notes

- Use `Button` (with a `label`) when the action has text; IconButton is only
  for icon-only affordances where space is constrained and the meaning is
  conventional (settings gear, close X, sync arrows).
- When wrapping in [Tooltip](tooltip.md), pass `title=""` to suppress the
  native title so hover doesn't show both.
- Use `busy` for an in-flight action; keep the request guard in the action handler as well, including for shortcuts and direct calls. Busy takes precedence over `disabled`, ignores held-key repeats, and consumes repeat activation. The spinner is decorative; when reduced motion is requested, the spinner is hidden and the button keeps its icon visible while the busy name and `aria-disabled` convey the state. Announce results separately when needed.
- Use `ariaDisabled` instead of `disabled` when keyboard users still need to
  encounter the unavailable action in the tab order. The component prevents
  its `onclick` callback from running.
- `{@attach}` reaches the button, so a `MenuTrigger` `child` or Typeahead
  `trigger` attachment can make an IconButton a popup trigger.
- Focus is a 2px `--accent-blue` outline on `:focus-visible` only.
- For a labelled action that degrades to icon-only under pressure, prefer
  [FitStages](fit-stages.md) with a `Button` stage and an `IconButton`
  stage.

Checker: `hand-rolled-icon-button` flags `icon-btn` / `icon-button` class
names in consuming projects.
