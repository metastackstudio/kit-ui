# RefreshControl

Refresh button plus an "Updated Xm ago" label with built-in auto-refresh.
Extracted from agentsview.

The page owns the initial load; this control keeps data fresh afterwards. The
interval is armed at mount without an immediate fetch, a manual click refreshes
now and resets the timer, and the age label ticks forward once a minute without
refetching.

`onRefresh` receives `"manual"` for a button click and `"auto"` for an interval tick, plus an `AbortSignal`. Return a promise that settles when the refresh completes. Manual refresh guards repeat activation immediately and reveals a local indicator and progress cursor after 150 ms; focus and control size remain stable. A single status reports completion, including unchanged data, or failure with a retry instruction. After a successful refresh the button unlocks, its cursor and accessible name return to normal and the status appears immediately; a revealed indicator stays for the rest of its 300 ms minimum dwell as a decorative visual, hidden from assistive technology and not blocking a retry. A failed refresh removes the indicator immediately so it cannot obscure the retry instruction. While that completion or failure status is visible it replaces the age label, so the control shows one message at a time; starting the next refresh or receiving a newer `lastUpdatedAt` clears the status and restores the age label. An `ageTooltip` stays attached to whichever message is showing. Automatic refreshes are silent and do not show a busy control.

Keep existing content mounted during refresh. Apply results only if the signal has not been aborted; a manual refresh aborts an older automatic one, and unmount aborts owned work. The app remains responsible for guarding results from other sources. An automatic tick is skipped while another refresh is running. Do not add a second live announcement or a full-page loading indicator. If the content needs `aria-busy`, clear it before the callback resolves, and keep the status outside that region.

```svelte
<script lang="ts">
  import { RefreshControl } from "@kenn-io/kit-ui";
  let lastUpdatedAt = $state<number | null>(null);
  async function refresh(reason: "manual" | "auto", signal: AbortSignal) {
    const data = await fetchData({ signal });
    if (signal.aborted) return;
    applyData(data);
    lastUpdatedAt = Date.now();
    return data.changed ? "Refreshed" : "Refreshed, no changes";
  }
</script>

<RefreshControl {lastUpdatedAt} onRefresh={refresh} label="Refresh usage" />
```

## Props

| Prop                | Type                                                                                        | Default                           | Notes                                                             |
| ------------------- | ------------------------------------------------------------------------------------------- | --------------------------------- | ----------------------------------------------------------------- |
| `lastUpdatedAt`     | `number \| null`                                                                            | required                          | Epoch ms of last successful fetch                                 |
| `onRefresh`         | `(reason: RefreshReason, signal: AbortSignal) => void \| string \| Promise<void \| string>` | required                          | Return a completion message or use the default; reject on failure |
| `busyLabel`         | `string`                                                                                    | label + `", refreshing…"`         | Include the action label                                          |
| `completionMessage` | `string`                                                                                    | `"Refreshed, no changes"`         | Default manual completion                                         |
| `errorMessage`      | `string`                                                                                    | `"Could not refresh. Try again."` | Manual failure and retry instruction                              |
| `label`             | `string`                                                                                    | `"Refresh"`                       | Accessible action name                                            |
| `title`             | `string`                                                                                    | `label`                           | Tooltip                                                           |
| `intervalMs`        | `number`                                                                                    | `300000`                          | Read once at mount                                                |
| `formatAge`         | `(lastUpdatedAt: number \| null, now: number) => string`                                    | `formatRefreshAge`                | Localized age label                                               |
| `locale`            | `string`                                                                                    | browser locale                    | Timestamp tooltip locale                                          |
| `ageWidthSamples`   | `readonly string[]`                                                                         | content width                     | Reserves age box width                                            |
| `ageTooltip`        | `Snippet`                                                                                   | omitted                           | Rich age tooltip                                                  |
| `size`              | `"sm" \| "md"`                                                                              | `"md"`                            | Button size                                                       |

## Localization

The age label defaults to `formatRefreshAge`'s English strings (`"—"`,
`"Updated just now"`, `"Updated 3m ago"` / `"3h ago"` / `"3d ago"`). Pass
`formatAge` to render localized strings instead; the component calls it with
`lastUpdatedAt` and its once-a-minute clock tick, so the label advances
without a refetch. The tick is clamped to `lastUpdatedAt` (a fresh update can
outrun the minute clock), so formatters can assume a non-negative age:

```svelte
<RefreshControl
  {lastUpdatedAt}
  onRefresh={refresh}
  formatAge={(at, now) =>
    at === null ? m.not_updated() : m.minutes_ago({ count: minutesBetween(at, now) })}
/>
```

The age label's hover tooltip (the full timestamp) formats with the browser
locale, or `locale` when set — pass both `formatAge` and `locale` for a fully
localized control.

The underlying `createRefreshScheduler` / `formatRefreshAge` utilities are also
exported — see [utilities](../utilities.md).

## Fixed-width age label

By default the label hugs its content, so "Updated just now" and "Updated 3m
ago" take different widths and shift whatever follows the control. Pass
`ageWidthSamples` to stop that: the label box reserves the width of its widest
sample (rendered invisibly in the same grid cell, in the consumer's real font
and locale), and any text longer than every sample clips with an ellipsis
instead of growing the box. Include the widest string each variant can
produce, and remember that a localized formatter needs localized samples:

```svelte
<RefreshControl
  {lastUpdatedAt}
  onRefresh={refresh}
  formatAge={formatAgeWithDuration}
  ageWidthSamples={["Not updated", "Updated just now", "Updated 999d ago (99m 59s)"]}
/>
```

The label uses tabular figures, so digits of different values line up.

## Age label tooltip

The age label carries the full timestamp as a native `title`. Pass an
`ageTooltip` snippet to show rich content instead, rendered through
[Tooltip](tooltip.md) on hover and keyboard focus. The snippet replaces the
timestamp, so include it yourself if it still matters. The panel sizes to the
snippet's content instead of the 280px text-tooltip cap:

```svelte
<RefreshControl {lastUpdatedAt} onRefresh={refresh}>
  {#snippet ageTooltip()}
    <dl>
      {#each steps as step}
        <dt>{step.name}</dt>
        <dd>{step.duration}</dd>
      {/each}
    </dl>
  {/snippet}
</RefreshControl>
```
