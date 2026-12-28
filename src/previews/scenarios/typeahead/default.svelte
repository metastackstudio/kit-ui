<script lang="ts">
  import Typeahead from "../../../lib/components/Typeahead.svelte";
  import type { TypeaheadOption } from "../../../lib/components/typeahead.js";

  let repo = $state("");
  const repos: TypeaheadOption[] = [
    { name: "kenn-io/actions", label: "kenn-io/actions", displayLabel: "actions" },
    { name: "kenn-io/agentsview", label: "kenn-io/agentsview", displayLabel: "agentsview" },
    { name: "kenn-io/benchdb", label: "kenn-io/benchdb", displayLabel: "benchdb" },
    { name: "kenn-io/conbench", label: "kenn-io/conbench", displayLabel: "conbench" },
    { name: "kenn-io/constitution", label: "kenn-io/constitution", displayLabel: "constitution" },
    { name: "kenn-io/docbank", label: "kenn-io/docbank", displayLabel: "docbank" },
    { name: "kenn-io/fastgcl", label: "kenn-io/fastgcl", displayLabel: "fastgcl" },
    { name: "kenn-io/forge", label: "kenn-io/forge", displayLabel: "Forge" },
    { name: "kenn-io/ghosthub", label: "kenn-io/ghosthub", displayLabel: "ghosthub" },
    {
      name: "kenn-io/ghosthub-nightly",
      label: "kenn-io/ghosthub-nightly",
      displayLabel: "ghosthub-nightly",
    },
    { name: "kenn-io/homebrew-tap", label: "kenn-io/homebrew-tap", displayLabel: "homebrew-tap" },
    { name: "kenn-io/kata", label: "kenn-io/kata", displayLabel: "kata" },
    { name: "kenn-io/kennembed", label: "kenn-io/kennembed", displayLabel: "kennembed" },
    { name: "kenn-io/kit", label: "kenn-io/kit", displayLabel: "kit" },
    { name: "kenn-io/kit-ui", label: "kenn-io/kit-ui", displayLabel: "kit-ui" },
    { name: "kenn-io/kwt", label: "kenn-io/kwt", displayLabel: "kwt" },
    { name: "kenn-io/msgvault", label: "kenn-io/msgvault", displayLabel: "msgvault" },
    { name: "kenn-io/quixote", label: "kenn-io/quixote", displayLabel: "quixote" },
    { name: "kenn-io/roborev", label: "kenn-io/roborev", displayLabel: "roborev" },
    { name: "kenn-io/tspp", label: "kenn-io/tspp", displayLabel: "tspp" },
    { name: "kenn-io/vibepulse", label: "kenn-io/vibepulse", displayLabel: "vibepulse" },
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
