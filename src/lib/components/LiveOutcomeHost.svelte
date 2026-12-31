<script lang="ts">
  import type { LiveOutcome } from "./live-outcome.js";

  interface Props {
    outcome: LiveOutcome;
  }

  let { outcome }: Props = $props();
</script>

<div class="kit-live-outcome" role="status" aria-atomic="true">{$outcome.status}</div>
<div class="kit-live-outcome kit-live-outcome--alert" role="alert" aria-atomic="true">
  {$outcome.alert}
</div>

<style>
  .kit-live-outcome:not(:empty) {
    padding: var(--space-3) var(--space-4);
    color: var(--text-primary);
    background: var(--bg-surface);
    border: var(--border-width) solid var(--border-default);
    border-radius: var(--radius-sm);
    font-size: var(--font-size-md);
    overflow-wrap: anywhere;
  }

  .kit-live-outcome--alert:not(:empty) {
    border-color: var(--accent-red);
  }
</style>
