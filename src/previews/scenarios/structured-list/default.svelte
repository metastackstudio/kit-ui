<script lang="ts">
  import Chip from "../../../lib/components/Chip.svelte";
  import StructuredList from "../../../lib/components/StructuredList.svelte";
  import StructuredListRow from "../../../lib/components/StructuredListRow.svelte";
</script>

<StructuredList
  ariaLabel="Publishing targets"
  primaryLabel="Target"
  secondaryLabel="Identity"
  descriptionLabel="Observation"
  statusLabel="Status"
>
  <StructuredListRow ariaLabel="Show package registry details">
    {#snippet primary()}Package registry{/snippet}
    {#snippet secondary()}example-project{/snippet}
    {#snippet description()}1.4.2 is current{/snippet}
    {#snippet status()}<Chip tone="success">Current</Chip>{/snippet}
    {#snippet detail()}Last checked 2 minutes ago.{/snippet}
  </StructuredListRow>
</StructuredList>
