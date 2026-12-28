<script lang="ts">
  import Chip from "../../../lib/components/Chip.svelte";

  let open = $state(false);
  function toggle(): void {
    open = !open;
  }
</script>

<div style="display: flex; flex-wrap: wrap; gap: 8px; align-items: center;">
  <Chip tone="success">Open</Chip>
  <Chip tone="merged">Merged</Chip>
  <Chip tone="success" dot>Running</Chip>
  <Chip tone="info" interactive expanded={open} onclick={toggle}>Filter</Chip>
</div>
