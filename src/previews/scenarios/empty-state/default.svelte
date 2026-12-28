<script lang="ts">
  import InboxIcon from "@lucide/svelte/icons/inbox";
  import Button from "../../../lib/components/Button.svelte";
  import EmptyState from "../../../lib/components/EmptyState.svelte";

  let added = $state(false);
  function add(): void {
    added = true;
  }
</script>

<EmptyState
  title="No sessions yet"
  description="Connect a repository to start tracking agent sessions."
>
  {#snippet icon()}
    <InboxIcon size="24" aria-hidden="true" />
  {/snippet}
  <Button
    label={added ? "Repository added" : "Add repository"}
    surface="solid"
    tone="info"
    onclick={add}
  />
</EmptyState>
