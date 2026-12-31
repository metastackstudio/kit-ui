<script module lang="ts">
  export type { JobState } from "./job-entry.js";
</script>

<script lang="ts">
  import Button from "./Button.svelte";
  import Progress from "./Progress.svelte";
  import { jobStateLabels, type JobState } from "./job-entry.js";

  interface Props {
    name: string;
    state: JobState;
    /** Override the visible state label for localization. */
    stateLabel?: string;
    detail?: string;
    progress?: { label: string; value?: number; max?: number; valueText?: string };
    action?: { label: string; run: () => void };
  }

  let { name, state, stateLabel, detail, progress, action }: Props = $props();
</script>

<article class="kit-job-entry" aria-label={name}>
  <div class="kit-job-entry__heading">
    <strong>{name}</strong>
    <span>{stateLabel ?? jobStateLabels[state]}</span>
  </div>
  {#if detail}<p>{detail}</p>{/if}
  {#if progress}
    <Progress {...progress} showValue />
  {/if}
  {#if action}
    <div><Button label={action.label} onclick={action.run} /></div>
  {/if}
</article>

<style>
  .kit-job-entry {
    display: grid;
    gap: var(--space-3);
    padding: var(--space-4);
    border: 1px solid var(--border-default);
    border-radius: var(--radius-sm);
    color: var(--text-primary);
    font-size: var(--font-size-sm);
  }
  .kit-job-entry__heading {
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    gap: var(--space-2);
  }
  p {
    margin: 0;
  }
</style>
