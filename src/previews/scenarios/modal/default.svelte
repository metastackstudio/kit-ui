<script lang="ts">
  import Button from "../../../lib/components/Button.svelte";
  import Modal from "../../../lib/components/Modal.svelte";

  type SizeModal = "small" | "medium" | "large";
  const sizes: Record<SizeModal, { label: string; width: string }> = {
    small: { label: "Small dialog (360px)", width: "360px" },
    medium: { label: "Medium dialog (480px)", width: "480px" },
    large: { label: "Large dialog (720px)", width: "720px" },
  };

  let active = $state<"delete" | SizeModal | "footer" | "no-close" | "headerless" | null>(null);
  let deleted = $state(false);

  function confirmDelete(): void {
    deleted = true;
    active = null;
  }
</script>

<div class="buttons">
  <Button
    label="Delete session"
    tone="danger"
    surface="solid"
    onclick={() => (active = "delete")}
  />
  <Button label="Small modal" onclick={() => (active = "small")} />
  <Button label="Medium modal" onclick={() => (active = "medium")} />
  <Button label="Large modal" onclick={() => (active = "large")} />
  <Button label="Footer slot" onclick={() => (active = "footer")} />
  <Button label="No close button" onclick={() => (active = "no-close")} />
  <Button label="Headerless" onclick={() => (active = "headerless")} />
</div>
<p role="status">{deleted ? "Session deleted" : "Session still exists"}</p>

{#if active === "delete"}
  <Modal title="Delete session" onclose={() => (active = null)}>
    <p>This cannot be undone.</p>
    {#snippet footer()}
      <Button label="Cancel" onclick={() => (active = null)} />
      <Button label="Delete" tone="danger" surface="solid" onclick={confirmDelete} />
    {/snippet}
  </Modal>
{:else if active === "small" || active === "medium" || active === "large"}
  <Modal
    title={sizes[active].label}
    width={sizes[active].width}
    maxWidth="calc(100vw - 32px)"
    onclose={() => (active = null)}
  >
    <p>Modal width is set with the width prop and clamped by maxWidth on narrow screens.</p>
    <p>Content scrolls vertically when the panel reaches its maxHeight.</p>
  </Modal>
{:else if active === "footer"}
  <Modal title="Rename workspace" onclose={() => (active = null)}>
    <p>The footer snippet pins follow-up actions below the scrollable body.</p>
    {#snippet footer()}
      <Button label="Cancel" onclick={() => (active = null)} />
      <Button label="Save" surface="solid" tone="info" onclick={() => (active = null)} />
    {/snippet}
  </Modal>
{:else if active === "no-close"}
  <Modal title="No close button" closable={false} onclose={() => (active = null)}>
    <p>Escape and the backdrop still dismiss the dialog.</p>
  </Modal>
{:else if active === "headerless"}
  <Modal ariaLabel="Headerless dialog" closable={false} onclose={() => (active = null)}>
    <p>Omit the title and close button for a lightweight confirmation surface.</p>
  </Modal>
{/if}

<style>
  .buttons {
    display: flex;
    flex-wrap: wrap;
    gap: var(--space-3);
  }

  p {
    margin: 0;
    color: var(--text-secondary);
    font-size: var(--font-size-sm);
  }
</style>
