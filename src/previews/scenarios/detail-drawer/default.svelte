<script lang="ts">
  import Button from "../../../lib/components/Button.svelte";
  import DetailDrawer from "../../../lib/components/DetailDrawer.svelte";

  let open = $state(false);
</script>

<Button label="Open details" onclick={() => (open = true)} />
{#if open}
  <DetailDrawer title="acme/widgets#128" onclose={() => (open = false)}>
    <p>Detail content for the selected item.</p>
  </DetailDrawer>
{/if}
