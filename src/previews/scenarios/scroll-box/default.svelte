<script lang="ts">
  import ScrollBox from "../../../lib/components/ScrollBox.svelte";

  let viewport = $state<HTMLDivElement>();
  const items = Array.from({ length: 16 }, (_, i) => ({ id: i, label: `Activity row ${i + 1}` }));
  function handleScroll(): void {}
</script>

<div style="height: 180px; width: 280px;">
  <ScrollBox label="Activity feed" bind:viewport onscroll={handleScroll}>
    {#each items as item (item.id)}
      <div style="padding: 6px 10px; border-bottom: 1px solid var(--border-muted);">
        {item.label}
      </div>
    {/each}
  </ScrollBox>
</div>
