<script lang="ts">
  import Typeahead from "../../../lib/components/Typeahead.svelte";
  import type { TypeaheadOption } from "../../../lib/components/typeahead.js";

  let repo = $state("");
  const repos: TypeaheadOption[] = [
    { name: "kenn-io/forge", label: "kenn-io/forge", displayLabel: "Forge" },
    { name: "kenn-io/agentsview", label: "kenn-io/agentsview", displayLabel: "agentsview" },
  ];
</script>

<Typeahead
  options={repos}
  value={repo}
  fallbackLabel="All repositories"
  placeholder="Filter repositories…"
  onselect={(v) => {
    repo = v;
  }}
/>
