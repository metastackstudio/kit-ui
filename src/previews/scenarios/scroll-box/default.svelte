<script lang="ts">
  import ScrollBox from "../../../lib/components/ScrollBox.svelte";

  let viewport = $state<HTMLDivElement>();
  const items = Array.from({ length: 24 }, (_, i) => ({
    id: i,
    label: `Activity row ${i + 1}`,
  }));
  function handleScroll(): void {}
</script>

<div class="host">
  <ScrollBox label="Activity feed" bind:viewport onscroll={handleScroll}>
    {#each items as item (item.id)}
      <div class="row">{item.label}</div>
    {/each}
  </ScrollBox>
</div>

<style>
  .host {
    display: flex;
    flex-direction: column;
    height: 180px;
    width: min(100%, 420px);
    overflow: hidden;
    border: 1px solid var(--border-default);
    border-radius: var(--radius-md);
    background: var(--bg-surface);
  }

  .row {
    padding: var(--space-2) var(--space-5);
    border-bottom: 1px solid var(--border-muted);
    color: var(--text-secondary);
    font-size: var(--font-size-sm);
  }
</style>
