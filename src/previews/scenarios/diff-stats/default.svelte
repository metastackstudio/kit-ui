<script lang="ts">
  import DiffStats from "../../../lib/components/DiffStats.svelte";
</script>

<div style="display: flex; gap: 16px; align-items: center;">
  <DiffStats additions={1480} deletions={322} />
  <DiffStats additions={0} deletions={12} dimZeros />
</div>
