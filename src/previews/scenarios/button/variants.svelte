<script lang="ts">
  import Button from "../../../lib/components/Button.svelte";

  let lastAction = $state("none");
</script>

<div class="preview-row">
  <Button label="Save" tone="info" surface="solid" onclick={() => (lastAction = "save")} />
  <Button label="Cancel" onclick={() => (lastAction = "cancel")} />
  <Button label="Delete" tone="danger" surface="solid" onclick={() => (lastAction = "delete")} />
</div>
<p class="preview-result" role="status">Last action: {lastAction}</p>

<style>
  .preview-row {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--space-4);
  }

  .preview-result {
    margin: var(--space-5) 0 0;
    color: var(--text-muted);
    font-size: var(--font-size-sm);
  }
</style>
