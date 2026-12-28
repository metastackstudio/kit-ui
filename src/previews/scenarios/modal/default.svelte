<script lang="ts">
  import Button from "../../../lib/components/Button.svelte";
  import Modal from "../../../lib/components/Modal.svelte";

  let open = $state(false);
  let deleted = $state(false);

  function confirm(): void {
    deleted = true;
    open = false;
  }
</script>

<Button label="Delete session" tone="danger" surface="solid" onclick={() => (open = true)} />
<p role="status">{deleted ? "Session deleted" : "Session still exists"}</p>
{#if open}
  <Modal title="Delete session" onclose={() => (open = false)}>
    <p>This cannot be undone.</p>
    {#snippet footer()}
      <Button label="Cancel" onclick={() => (open = false)} />
      <Button label="Delete" tone="danger" surface="solid" onclick={confirm} />
    {/snippet}
  </Modal>
{/if}
