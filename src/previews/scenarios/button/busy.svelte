<script lang="ts">
  import Button from "../../../lib/components/Button.svelte";

  let refreshing = $state(false);

  function refresh(): void {
    refreshing = true;
    setTimeout(() => (refreshing = false), 1200);
  }
</script>

<div class="preview-row">
  <Button label="Refresh" busy={refreshing} busyLabel="Refreshing" onclick={refresh} />
  <Button label="Other action" />
</div>

<style>
  .preview-row {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--space-4);
  }
</style>
