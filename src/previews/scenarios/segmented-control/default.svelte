<script lang="ts">
  import SegmentedControl from "../../../lib/components/SegmentedControl.svelte";

  let filter = $state("all");
</script>

<SegmentedControl
  options={[
    { value: "all", label: "All" },
    { value: "prs", label: "PRs" },
    { value: "issues", label: "Issues" },
  ]}
  value={filter}
  onchange={(v) => (filter = v)}
  ariaLabel="Item filter"
/>
