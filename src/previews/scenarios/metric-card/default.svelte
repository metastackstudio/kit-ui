<script lang="ts">
  import MetricCard from "../../../lib/components/MetricCard.svelte";
</script>

<MetricCard label="Build health" value="98% successful" meta="24 hours" tone="success">
  One check failed in the last 24 hours.
  {#snippet footer()}Observed 2 minutes ago{/snippet}
</MetricCard>
