<script lang="ts">
  import FindBar from "../../../lib/components/FindBar.svelte";

  let query = $state("needle");
  let currentIndex = $state(0);
  let findOpen = $state(true);
  const matches = $derived(query.trim() ? [1, 2, 3] : []);
</script>

{#if findOpen}
  <FindBar
    bind:query
    matchCount={matches.length}
    {currentIndex}
    onnext={() => (currentIndex = matches.length ? (currentIndex + 1) % matches.length : 0)}
    onprev={() =>
      (currentIndex = matches.length ? (currentIndex - 1 + matches.length) % matches.length : 0)}
    onclose={() => (findOpen = false)}
    oninput={() => (currentIndex = 0)}
  />
{:else}
  <button type="button" onclick={() => (findOpen = true)}>Open find bar</button>
{/if}
