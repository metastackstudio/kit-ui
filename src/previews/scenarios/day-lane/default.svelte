<script lang="ts">
  import DayLane from "../../../lib/components/DayLane.svelte";
  import type { DayLaneItem } from "../../../lib/components/day-lane.js";

  let selected = $state<string | null>(null);
  const entries = [
    { id: "standup", axisMinute: 540, endMinute: 570, dateOnly: false },
    { id: "review", axisMinute: 840, endMinute: 900, dateOnly: false },
  ];
  const titles = new Map([
    ["standup", "Standup"],
    ["review", "Review"],
  ]);
  const items: DayLaneItem[] = $derived(
    entries.map((e) => ({
      id: e.id,
      startMinute: e.axisMinute,
      endMinute: e.endMinute,
      dateOnly: e.dateOnly,
      tone: "info",
      selected: e.id === selected,
    })),
  );
  function showList(_ids: string[]): void {}
</script>

<div style="height: 320px;">
  <DayLane
    {items}
    dayMinutes={1440}
    onselect={(id) => (selected = id)}
    onoverflow={({ ids }) => showList(ids)}
  >
    {#snippet item({ item, compact, columns })}
      <span class="title">{titles.get(item.id)}</span>
      {#if !compact && columns < 3}<span class="meta">…</span>{/if}
    {/snippet}
  </DayLane>
</div>
