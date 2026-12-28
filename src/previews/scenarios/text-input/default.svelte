<script lang="ts">
  import SearchInput from "../../../lib/components/SearchInput.svelte";
  import TextInput from "../../../lib/components/TextInput.svelte";

  let name = $state("");
  let query = $state("");
</script>

<TextInput bind:value={name} placeholder="Display name" />
<SearchInput bind:value={query} keys={["⌘", "K"]} block />
