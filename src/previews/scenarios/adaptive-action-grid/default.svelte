<script lang="ts">
  import AdaptiveActionGrid from "../../../lib/components/AdaptiveActionGrid.svelte";
  import Button from "../../../lib/components/Button.svelte";
  import SegmentedControl from "../../../lib/components/SegmentedControl.svelte";

  let filterState = $state("all");
  let refreshed = $state(0);

  function refresh(): void {
    refreshed += 1;
  }
</script>

{#snippet stateSelector()}
  <SegmentedControl
    options={[
      { value: "all", label: "All" },
      { value: "open", label: "Open" },
      { value: "closed", label: "Closed" },
    ]}
    value={filterState}
    onchange={(next) => (filterState = next)}
    ariaLabel="Result state"
  />
{/snippet}

{#snippet refreshAction()}
  <Button label={refreshed > 0 ? `Refreshed ${refreshed}` : "Refresh"} onclick={refresh} />
{/snippet}

<div style="max-width: 100%;">
  <AdaptiveActionGrid
    items={[
      { id: "state", content: stateSelector },
      { id: "refresh", content: refreshAction },
    ]}
    ariaLabel="Result controls"
    compactLabel="Filters and actions"
  />
</div>
