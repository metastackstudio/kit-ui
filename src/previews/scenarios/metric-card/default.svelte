<script lang="ts">
  import MetricCard from "../../../lib/components/MetricCard.svelte";
</script>

<div class="metrics">
  <MetricCard label="Build health" value="98% successful" meta="24 hours" tone="success">
    One check failed in the last 24 hours.
    {#snippet footer()}Observed 2 minutes ago{/snippet}
  </MetricCard>
  <MetricCard label="Published version" value="v2.8.0" meta="3 days ago">
    Available from every required channel.
    {#snippet footer()}Registry data is current{/snippet}
  </MetricCard>
</div>

<style>
  .metrics {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(210px, 1fr));
    gap: var(--space-5);
    width: 100%;
  }
</style>
