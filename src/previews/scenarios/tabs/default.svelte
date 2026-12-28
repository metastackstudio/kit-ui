<script lang="ts">
  import Tabs from "../../../lib/components/Tabs.svelte";
  import type { TabItem } from "../../../lib/components/tabs.js";

  const tabs: TabItem[] = [
    { id: "conversation", label: "Conversation", count: 4 },
    { id: "files", label: "Files changed", count: 38 },
  ];
  let value = $state("conversation");
</script>

<Tabs {tabs} bind:value ariaLabel="Pull request detail">
  {#snippet children(id)}
    {#if id === "files"}
      <p>File list for the pull request.</p>
    {:else}
      <p>Conversation for the pull request.</p>
    {/if}
  {/snippet}
</Tabs>
