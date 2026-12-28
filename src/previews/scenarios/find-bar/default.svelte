<script lang="ts">
  import FindBar from "../../../lib/components/FindBar.svelte";

  const lines = [
    "Read src/lib/stores/session.svelte.ts",
    "Edit src/lib/components/DateRangePicker.svelte",
    "Bash bun run check",
    "Read docs/components/date-range-picker.md",
    "Edit src/lib/components/FindBar.svelte",
    "Bash bun test checks/rules.test.ts",
  ];

  let visible = $state(true);
  let query = $state("");
  let currentIndex = $state(0);

  const matches = $derived.by(() => {
    const q = query.trim().toLowerCase();
    if (!visible || !q) return [];
    return lines.flatMap((line, index) => (line.toLowerCase().includes(q) ? [index] : []));
  });
  const safeIndex = $derived(matches.length === 0 ? 0 : Math.min(currentIndex, matches.length - 1));
  const activeLine = $derived(matches.length > 0 ? matches[safeIndex] : -1);

  function next(): void {
    if (matches.length > 0) currentIndex = (safeIndex + 1) % matches.length;
  }

  function prev(): void {
    if (matches.length > 0) currentIndex = (safeIndex - 1 + matches.length) % matches.length;
  }
</script>

<div class="pane">
  {#if visible}
    <FindBar
      bind:query
      matchCount={matches.length}
      currentIndex={safeIndex}
      onnext={next}
      onprev={prev}
      onclose={() => (visible = false)}
      oninput={() => (currentIndex = 0)}
    />
  {:else}
    <button type="button" class="reopen" onclick={() => (visible = true)}>Reopen find bar</button>
  {/if}
  <ul class="lines">
    {#each lines as line, index (line)}
      <li class:match={matches.includes(index)} class:current={index === activeLine}>
        {line}
      </li>
    {/each}
  </ul>
</div>

<style>
  .pane {
    width: min(100%, 560px);
    overflow: hidden;
    border: 1px solid var(--border-default);
    border-radius: var(--radius-md);
    background: var(--bg-surface);
  }

  .reopen {
    width: 100%;
    padding: var(--space-3) var(--space-5);
    border: 0;
    border-bottom: 1px solid var(--border-muted);
    background: transparent;
    color: var(--text-secondary);
    font: inherit;
    font-size: var(--font-size-sm);
    text-align: left;
    cursor: pointer;
  }

  .reopen:hover {
    background: var(--bg-surface-hover);
    color: var(--text-primary);
  }

  .lines {
    margin: 0;
    padding: var(--space-2) 0;
    list-style: none;
  }

  .lines li {
    padding: var(--space-1) var(--space-5);
    color: var(--text-secondary);
    font-family: var(--font-mono);
    font-size: var(--font-size-xs);
  }

  .lines li.match {
    background: color-mix(in srgb, var(--accent-amber) 12%, transparent);
  }

  .lines li.current {
    background: color-mix(in srgb, var(--accent-amber) 32%, transparent);
    color: var(--text-primary);
  }
</style>
