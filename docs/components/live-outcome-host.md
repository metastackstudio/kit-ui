# LiveOutcomeHost

Mount one `LiveOutcomeHost` in the app shell before any outcome, on every page, outside any `aria-busy` content and other live regions. It renders a polite status and an assertive alert as persistent sibling nodes. Place it in normal document flow where it cannot cover the focused control. It never moves focus. The host retains text until explicitly cleared or superseded; it does not dismiss messages on a timer.

```svelte
<script lang="ts">
  import { createLiveOutcome, LiveOutcomeHost } from "@kenn-io/kit-ui";
  const outcome = createLiveOutcome();
  async function save() {
    // After the operation finishes and busy content is no longer busy:
    await outcome.announce("status", "Changes saved.");
  }
</script>

<LiveOutcomeHost {outcome} />
<button onclick={save}>Save</button>
```

Create the controller per app instance or SSR request, not in a shared server module. Pass it to action handlers through app state or context. `announce(kind, text)` clears and updates the existing node on the next Svelte update, including for repeated text; a newer announcement or `clear(kind)` cancels a pending update. Use `status` for routine outcomes and reserve `alert` for interrupt-worthy failures, explaining what failed and the next step. Clear stale errors on retry. The controller stores the latest message in each channel, not a history of concurrent jobs; use a persistent job/result surface when a record is needed.

## Migration and ownership

A `FlashBanner`-only mount does not provide a mounted-before-use pair or a durable record. Mount this host at the shell and route important outcomes here or to a persistent job/result surface. Existing FlashBanner messages have their own live status and auto-dismiss; do not send the same message to both. Use transient flashes only for noncritical acknowledgements, or where another persistent record exists.

A durable inline result or error surface may instead be the sole live owner. Associate field errors with their controls; if the host announces an error, make the inline copy plain text. Copy controls with their own live feedback also own those announcements: do not duplicate them in the app host. Keep important results visible until corrected or superseded, unless another persistent record exists.

See [action feedback](../action-feedback.md) for composing these primitives.
