<script lang="ts">
  import RefreshCwIcon from "@lucide/svelte/icons/refresh-cw";
  import { onMount, tick as nextTick, untrack, type Snippet } from "svelte";
  import IconButton from "./IconButton.svelte";
  import Tooltip from "./Tooltip.svelte";
  import { createPendingActions, type PendingKey } from "../utils/pending-action.js";
  import {
    createRefreshScheduler,
    DEFAULT_REFRESH_INTERVAL_MS,
    formatRefreshAge,
    type RefreshReason,
  } from "../utils/refresh.js";

  // Re-evaluate the relative age label this often so it advances without a
  // data fetch.
  const REFRESH_LABEL_INTERVAL_MS = 60 * 1000;

  interface Props {
    /** Epoch ms of the last successful fetch, or null before the first load. */
    lastUpdatedAt: number | null;
    /** Refetch data. Return an optional completion message; honor the signal before applying results. */
    onRefresh: (
      reason: RefreshReason,
      signal: AbortSignal,
    ) => void | string | Promise<void | string>;
    /** Accessible busy name; include the action label. */
    busyLabel?: string;
    /** Default manual completion message, including unchanged results. */
    completionMessage?: string;
    /** Manual failure message with a retry instruction. */
    errorMessage?: string;
    /** Accessible name for the button (aria-label). */
    label?: string;
    /** Tooltip text; defaults to `label` when omitted. */
    title?: string;
    /** Auto-refresh cadence in ms; defaults to 5 minutes. */
    intervalMs?: number;
    /** Renders the age label; override to localize the default English
     * `formatRefreshAge` strings ("Updated 3m ago", …). `now` is the
     * component's minute clock tick, clamped so it is never earlier than
     * `lastUpdatedAt` — formatters can assume a non-negative age.
     * (`| undefined` keeps forwarding consumers with
     * exactOptionalPropertyTypes happy.) */
    formatAge?: ((lastUpdatedAt: number | null, now: number) => string) | undefined;
    /** BCP 47 tag for the timestamp tooltip on the age label, for apps whose
     * language setting can diverge from the browser locale. Omitted =
     * browser locale. Must be a valid tag — `toLocaleString` throws on
     * malformed input. */
    locale?: string | undefined;
    /** Strings the age box must be able to show without changing width.
     * The box reserves the width of the widest sample and clips anything
     * longer with an ellipsis, so swapping label variants ("Updated just
     * now" -> "Updated 3m ago") never moves whatever is laid out after the
     * control. Omitted = the box hugs its content. */
    ageWidthSamples?: readonly string[] | undefined;
    /** Rich hover/focus content for the age label, e.g. a per-step
     * breakdown of the last fetch. Replaces the label's default timestamp
     * `title`, so include the timestamp in the snippet if it still matters. */
    ageTooltip?: Snippet | undefined;
    /** `sm` sets a smaller, quiet glyph tight against the status text, so a
     * page toolbar's refresh reads as part of its "Updated ..." label and
     * not as a second copy of a top-bar Refresh button. */
    size?: "sm" | "md";
  }

  let {
    lastUpdatedAt,
    onRefresh,
    busyLabel,
    completionMessage = "Refreshed, no changes",
    errorMessage = "Could not refresh. Try again.",
    label = "Refresh",
    title,
    intervalMs = DEFAULT_REFRESH_INTERVAL_MS,
    formatAge = formatRefreshAge,
    locale = undefined,
    ageWidthSamples = undefined,
    ageTooltip = undefined,
    size = "md",
  }: Props = $props();

  const ageReserved = $derived(ageWidthSamples !== undefined && ageWidthSamples.length > 0);

  // The page owns the initial load — it alone knows when its URL/filter state
  // is hydrated — so this control only keeps the data fresh afterward. Arm the
  // interval without an immediate fetch (scheduleNext, not refreshNow) so the
  // first auto-refresh lands one interval out instead of racing the page's
  // mount; a manual click refreshes now and resets that timer. intervalMs is
  // read once at setup (untrack); a live cadence change would need a fresh
  // scheduler.
  const pending = createPendingActions();
  const key: PendingKey = ["refresh-control", "refresh", "manual"];
  let inFlight = $state(false);
  let visible = $state(false);
  let outcome = $state<{ message: string; lastUpdatedAt: number | null } | null>(null);
  let statusGeneration = 0;
  let autoController: AbortController | undefined;
  let mounted = true;
  const unsubscribe = pending.subscribe(() => {
    const state = pending.get(key);
    inFlight = state.inFlight;
    visible = state.visible;
  });

  // Outcome text belongs to the lastUpdatedAt it was announced for. A newer
  // successful fetch supersedes it, returning the control to the age label.
  const visibleStatus = $derived(
    outcome !== null && outcome.lastUpdatedAt === lastUpdatedAt ? outcome.message : "",
  );

  async function announceStatus(message: string): Promise<void> {
    const generation = ++statusGeneration;
    outcome = null;
    await nextTick();
    if (mounted && generation === statusGeneration) {
      outcome = { message, lastUpdatedAt };
    }
  }

  async function refresh(reason: RefreshReason) {
    if (reason === "auto") {
      if (inFlight || autoController) return;
      const controller = new AbortController();
      autoController = controller;
      try {
        await onRefresh(reason, controller.signal);
      } catch {
        // Background updates are silent; the app can aggregate failures.
      } finally {
        if (autoController === controller) autoController = undefined;
      }
      return;
    }
    if (inFlight) return;
    autoController?.abort();
    autoController = undefined;
    statusGeneration++;
    outcome = null;
    const result = await pending.run(key, (signal) => Promise.resolve(onRefresh(reason, signal)), {
      hideOnError: true,
      onSuccess: (message) => {
        void announceStatus(message || completionMessage);
      },
    });
    if (!mounted || result === "ignored") return;
    if (result === "error") void announceStatus(errorMessage);
    // On success the pending helper owns the decorative indicator's dwell tail.
    // The button and status are already unlocked here; on error hideOnError
    // removes the indicator immediately.
  }

  const scheduler = createRefreshScheduler(
    (reason) => {
      void refresh(reason);
    },
    untrack(() => intervalMs),
  );

  // Local clock that ticks once a minute so the age label re-derives without
  // a data fetch. Seeded once at mount. A fresh lastUpdatedAt can outrun the
  // clock by up to a tick, so clamp `now` to it — otherwise formatAge would
  // see a negative age right after a refresh.
  let tick = $state(Date.now());
  const ageLabel = $derived(
    formatAge(lastUpdatedAt, lastUpdatedAt === null ? tick : Math.max(tick, lastUpdatedAt)),
  );

  onMount(() => {
    scheduler.scheduleNext();
    let labelTimer: ReturnType<typeof setTimeout> | undefined;
    function scheduleLabelTick() {
      labelTimer = setTimeout(() => {
        tick = Date.now();
        scheduleLabelTick();
      }, REFRESH_LABEL_INTERVAL_MS);
    }
    scheduleLabelTick();
    return () => {
      mounted = false;
      autoController?.abort();
      unsubscribe();
      pending.destroy();
      scheduler.stop();
      if (labelTimer !== undefined) clearTimeout(labelTimer);
    };
  });
</script>

<div class={["kit-refresh-control", size === "sm" && "kit-refresh-control--sm"]}>
  <IconButton
    {size}
    class={inFlight
      ? "kit-refresh-control__btn kit-refresh-control__btn--in-flight"
      : "kit-refresh-control__btn"}
    onclick={() => scheduler.refreshNow("manual")}
    busy={inFlight && visible}
    indicator={visible}
    ariaDisabled={inFlight}
    busyLabel={busyLabel ?? `${label}, refreshing…`}
    title={title ?? label}
    ariaLabel={label}
  >
    <RefreshCwIcon size={size === "sm" ? 12 : 14} strokeWidth="2" aria-hidden="true" />
  </IconButton>
  {#if ageTooltip}
    <Tooltip content={ageTooltip} focusable class="kit-refresh-control__tooltip">
      {@render message()}
    </Tooltip>
  {:else}
    {@render message()}
  {/if}
</div>

{#snippet message()}
  {#if visibleStatus === ""}
    <div class="kit-refresh-control__status">
      {@render ageBox(
        lastUpdatedAt === null ? undefined : new Date(lastUpdatedAt).toLocaleString(locale),
      )}
    </div>
  {/if}
  <span class="kit-refresh-control__announcement" role="status">{visibleStatus}</span>
{/snippet}

{#snippet ageBox(title: string | undefined)}
  <span
    class={ageReserved
      ? "kit-refresh-control__age kit-refresh-control__box kit-refresh-control__box--reserved"
      : "kit-refresh-control__age kit-refresh-control__box"}
    {title}
  >
    <span class="kit-refresh-control__text" data-capture-hide>{ageLabel}</span>
    {#if ageReserved}
      {#each ageWidthSamples ?? [] as sample, index (index)}
        <span class="kit-refresh-control__sample" aria-hidden="true">{sample}</span>
      {/each}
    {/if}
  </span>
{/snippet}

<style>
  .kit-refresh-control {
    min-height: 28px;
    display: inline-flex;
    align-items: center;
    gap: 8px;
  }

  /* Guarded as soon as the request starts; only the decorative spinner waits
   * for the pending-action reveal, so the button must not dim in the meantime.
   * The progress cursor comes from IconButton's busy state, so it also waits
   * for the reveal and clears with completion rather than lingering in the tail. */
  .kit-refresh-control :global(.kit-refresh-control__btn--in-flight[aria-disabled="true"]) {
    opacity: 1;
  }

  /* Keep the tooltip trigger's box the same height whether it wraps the age
   * label or an outcome message, so a label swap cannot flip it top/bottom. */
  .kit-refresh-control :global(.kit-tooltip-trigger) {
    min-height: 24px;
    align-items: center;
  }

  .kit-refresh-control__announcement {
    font-size: var(--font-size-xs);
    color: var(--text-secondary);
  }

  .kit-refresh-control--sm {
    min-height: 24px;
    gap: var(--space-1);
  }

  .kit-refresh-control--sm :global(.kit-refresh-control__btn) {
    color: var(--text-muted);
  }

  .kit-refresh-control__status {
    min-height: 24px;
    display: flex;
    align-items: center;
    gap: 8px;
    color: var(--text-muted);
    font-size: var(--font-size-xs);
    white-space: nowrap;
    font-variant-numeric: tabular-nums;
  }

  /* The age box is a one-cell grid: the visible text and the hidden width
   * samples all occupy cell 1/1, so the box is as wide as the widest of
   * them and never changes when the text does. */
  .kit-refresh-control__box {
    display: inline-grid;
    min-width: 0;
  }

  .kit-refresh-control__box > * {
    grid-area: 1 / 1;
  }

  /* Rich label tooltips (a per-step breakdown, a waterfall) size to their
   * content; the 280px cap on text tooltips would wrap or clip them. */
  .kit-refresh-control :global(.kit-refresh-control__tooltip) {
    max-width: calc(100vw - 32px);
  }

  .kit-refresh-control__sample {
    visibility: hidden;
    pointer-events: none;
  }

  /* With samples present the text contributes nothing to the box's
   * intrinsic width (width: 0) and then stretches to the sample-set width
   * (min-width: 100%), so even a string longer than every sample cannot
   * grow the box; it clips with an ellipsis instead. */
  .kit-refresh-control__box--reserved > .kit-refresh-control__text {
    width: 0;
    min-width: 100%;
    overflow: hidden;
    text-overflow: ellipsis;
  }
</style>
