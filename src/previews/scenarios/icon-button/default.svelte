<script lang="ts">
  import RefreshCwIcon from "@lucide/svelte/icons/refresh-cw";
  import IconButton from "../../../lib/components/IconButton.svelte";

  let synced = $state(0);
  function sync(): void {
    synced += 1;
  }
</script>

<IconButton ariaLabel="Sync" onclick={sync}>
  <RefreshCwIcon size="14" strokeWidth="2" aria-hidden="true" />
</IconButton>
<p role="status">Synced {synced} time{synced === 1 ? "" : "s"}</p>
