<script lang="ts">
  import RefreshControl from "../../../lib/components/RefreshControl.svelte";

  let lastUpdatedAt = $state<number | null>(null);
  let busy = $state(false);

  async function refetch(): Promise<void> {
    await new Promise((resolve) => setTimeout(resolve, 300));
  }

  async function refresh(): Promise<void> {
    busy = true;
    await refetch();
    lastUpdatedAt = Date.now();
    busy = false;
  }
</script>

<RefreshControl {lastUpdatedAt} {busy} onRefresh={refresh} label="Refresh usage" />
