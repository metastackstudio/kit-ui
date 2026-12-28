<script lang="ts">
  import Chip from "../../../lib/components/Chip.svelte";
  import ChipStack from "../../../lib/components/ChipStack.svelte";
  import type { ChipTone } from "../../../lib/components/chip.js";

  const labels: { name: string; tone: ChipTone }[] = [
    { name: "bug", tone: "danger" },
    { name: "frontend", tone: "info" },
    { name: "urgent", tone: "warning" },
    { name: "merged", tone: "merged" },
    { name: "docs", tone: "muted" },
    { name: "backend", tone: "workspace" },
  ];
</script>

<ChipStack items={labels} maxVisible={4} key={(l) => l.name} ariaLabel="Labels">
  {#snippet chip(label)}
    <Chip tone={label.tone} size="sm">{label.name}</Chip>
  {/snippet}
</ChipStack>
