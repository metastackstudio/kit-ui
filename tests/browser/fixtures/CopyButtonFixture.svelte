<script lang="ts">
  import CopyButton from "../../../src/lib/components/CopyButton.svelte";
  let shown = $state(true);
</script>

<button onclick={() => (shown = false)}>Unmount</button>
{#if shown}
  <CopyButton text="example" copiedLabel="Example copied" failedLabel="Copy failed" />
{/if}
