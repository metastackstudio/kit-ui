# CopyButton

Icon button that copies text and flashes a check mark. Extracted from
agentsview.

## Self-managed (most common)

Pass `text`; the component copies it (with a legacy fallback for non-secure
contexts) and shows the check for 1.5 s. It announces success or failure through its own
local status region; do not announce the same outcome again through an app-level
host. Customize `copiedLabel` and `failedLabel` for the content and locale:

```svelte
<CopyButton
  text={sessionId}
  copiedLabel="Session ID copied"
  failedLabel="Could not copy session ID"
/>
```

## Controlled

Omit `text` and drive the state yourself. In controlled mode the caller owns
copying and announcing its outcome:

```svelte
<CopyButton copied={copiedFlag} onclick={copyComputedContent} />
```

## Props

| Prop                            | Type                                           | Default                        | Notes                                                                                                                                                  |
| ------------------------------- | ---------------------------------------------- | ------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `text`                          | `string`                                       | —                              | Enables self-managed mode                                                                                                                              |
| `copied`                        | `boolean`                                      | `false`                        | Controlled mode indicator                                                                                                                              |
| `ariaLabel` / `copiedAriaLabel` | `string`                                       | `"Copy"` / `"Copied"`          |                                                                                                                                                        |
| `copiedLabel` / `failedLabel`   | `string`                                       | `"Copied"` / `"Couldn't copy"` | Self-managed outcome announcements                                                                                                                     |
| `title` / `copiedTitle`         | `string`                                       | `"Copy"` / `"Copied"`          |                                                                                                                                                        |
| `revealOnHover`                 | `boolean`                                      | `false`                        | Start invisible; the parent reveals `.kit-copy-btn` on hover (`.parent:hover .kit-copy-btn { opacity: 1; }`). Always visible on touch and when focused |
| `onclick`                       | `(event: MouseEvent) => void \| Promise<void>` | —                              | Runs after the self-managed copy, if any                                                                                                               |
| `class`                         | `string`                                       | `""`                           |                                                                                                                                                        |

Use [CopyCommand](copy-command.md) for shell commands and
[CopyValue](copy-value.md) for a value inside a sentence.

See [action feedback](../action-feedback.md) for composing these primitives.
