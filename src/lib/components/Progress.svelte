<script lang="ts">
  interface Props {
    /** Accessible name; also visible unless showLabel is false. */
    label: string;
    /** Omit for indeterminate work. */
    value?: number;
    min?: number;
    max?: number;
    /** Human-readable value, shared by the visible text and accessibility tree. */
    valueText?: string;
    showLabel?: boolean;
    showValue?: boolean;
    status?: string;
  }

  let {
    label,
    value,
    min = 0,
    max = 100,
    valueText,
    showLabel = true,
    showValue = false,
    status,
  }: Props = $props();
  let lower = $derived(Number.isFinite(min) ? min : 0);
  let upper = $derived(Number.isFinite(max) && max > lower ? max : lower + 1);
  let current = $derived(
    value !== undefined && Number.isFinite(value)
      ? Math.min(upper, Math.max(lower, value))
      : undefined,
  );
  let percent = $derived(
    current === undefined ? undefined : ((current - lower) / (upper - lower)) * 100,
  );
  let displayValue = $derived(
    current === undefined ? undefined : (valueText ?? `${Math.round(percent ?? 0)}%`),
  );
</script>

<div class="kit-progress">
  {#if showLabel || status || (showValue && displayValue)}
    <div class="kit-progress__heading">
      {#if showLabel}<span>{label}</span>{/if}
      {#if status}<span>{status}</span>{/if}
      {#if showValue && displayValue}<span aria-hidden="true">{displayValue}</span>{/if}
    </div>
  {/if}
  <div
    class="kit-progress__track"
    role="progressbar"
    aria-label={label}
    aria-valuemin={lower}
    aria-valuemax={upper}
    aria-valuenow={current}
    aria-valuetext={current === undefined ? undefined : displayValue}
  >
    <div
      class:kit-progress__indeterminate={current === undefined}
      class="kit-progress__fill"
      style:width={percent === undefined ? undefined : `${percent}%`}
    ></div>
  </div>
</div>

<style>
  .kit-progress {
    display: grid;
    gap: var(--space-2);
  }
  .kit-progress__heading {
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    gap: var(--space-2);
    color: var(--text-primary);
    font-size: var(--font-size-sm);
  }
  .kit-progress__track {
    overflow: hidden;
    height: var(--space-4);
    background: var(--bg-surface);
    border: 1px solid var(--border-default);
    border-radius: var(--radius-sm);
  }
  .kit-progress__fill {
    height: 100%;
    background: var(--accent-blue);
  }
  .kit-progress__indeterminate {
    width: 40%;
    animation: kit-progress-travel 1.4s ease-in-out infinite alternate;
  }
  @keyframes kit-progress-travel {
    from {
      transform: translateX(0);
    }
    to {
      transform: translateX(150%);
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .kit-progress__indeterminate {
      animation: none;
    }
  }
  @media (forced-colors: active) {
    .kit-progress__track {
      border-color: CanvasText;
    }
    .kit-progress__fill {
      background: Highlight;
    }
  }
</style>
