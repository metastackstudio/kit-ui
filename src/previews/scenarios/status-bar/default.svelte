<script lang="ts">
  import StatusBar from "../../../lib/components/StatusBar.svelte";

  const prCount = 3;
  const issueCount = 12;
  const version = "v1.2.0";
</script>

<StatusBar>
  {#snippet left()}
    <span>{prCount} PRs</span>
    <span class="sep">&middot;</span>
    <span>{issueCount} issues</span>
  {/snippet}
  {#snippet right()}
    <span class="synced">synced 2m ago</span>
    <span class="sep">&middot;</span>
    <span>{version}</span>
  {/snippet}
</StatusBar>
