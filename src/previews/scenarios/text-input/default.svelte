<script lang="ts">
  import SearchInput from "../../../lib/components/SearchInput.svelte";
  import TextInput from "../../../lib/components/TextInput.svelte";

  let name = $state("");
  let query = $state("");
</script>

<div class="stack">
  <TextInput bind:value={name} placeholder="Display name" ariaLabel="Display name" />
  <SearchInput bind:value={query} keys={["⌘", "K"]} block />
</div>

<style>
  .stack {
    display: flex;
    flex-direction: column;
    gap: var(--space-4);
    width: min(100%, 420px);
  }
</style>
