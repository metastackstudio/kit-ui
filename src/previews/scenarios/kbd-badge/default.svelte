<script lang="ts">
  import KbdBadge from "../../../lib/components/KbdBadge.svelte";
</script>

<div style="display: flex; flex-wrap: wrap; gap: 12px; align-items: center;">
  <KbdBadge keys={["⌘", "K"]} />
  <KbdBadge keys={["Ctrl", "⇧", "P"]} />
  <KbdBadge keys={["⌘", "K"]} joiner="compact" />
  <KbdBadge keys={["Ctrl", "Shift", "P"]} joiner="plus" />
  <KbdBadge keys={["g", "i"]} joiner="plus" ariaLabel="g then i" />
</div>
