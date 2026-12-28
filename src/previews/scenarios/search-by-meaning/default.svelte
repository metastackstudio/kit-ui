<script lang="ts">
  import SearchByMeaningRow from "../../../lib/components/SearchByMeaningRow.svelte";
  import SearchByMeaningHint from "../../../lib/components/SearchByMeaningHint.svelte";
  import type { SearchByMeaningState } from "../../../lib/components/search-by-meaning.js";

  let state = $state<SearchByMeaningState>({ kind: "off", downloadBytes: 290_000_000 });
  function turnOn(): void {
    state = { kind: "on" };
  }
  function useBuiltIn(): void {
    state = { kind: "off", downloadBytes: 290_000_000 };
  }
</script>

<SearchByMeaningRow {state} itemNoun="messages" onturnon={turnOn} onusebuiltin={useBuiltIn} />
<SearchByMeaningHint onturnon={turnOn} />
