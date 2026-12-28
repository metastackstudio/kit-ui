<script lang="ts">
  import VirtualList from "../../../lib/components/VirtualList.svelte";

  interface Session {
    id: string;
    name: string;
  }
  let active = $state(-1);
  let opened = $state("");
  const sessions: Session[] = Array.from({ length: 40 }, (_, index) => ({
    id: `session-${index + 1}`,
    name: `Session ${index + 1}`,
  }));
  function open(item: Session): void {
    opened = item.name;
  }
</script>

<div style="height: 220px; width: 320px;">
  <VirtualList
    items={sessions}
    estimateHeight={36}
    bind:activeIndex={active}
    onactivate={open}
    ariaLabel="Sessions"
  >
    {#snippet row(item, index, isActive)}
      <div style="padding: 6px 10px;" data-active={isActive ? "" : undefined}>
        {index + 1}. {item.name}
      </div>
    {/snippet}
    {#snippet empty()}<p>No sessions</p>{/snippet}
  </VirtualList>
</div>
<p role="status">{opened || "No session opened"}</p>
