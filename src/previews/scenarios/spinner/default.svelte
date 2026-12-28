<script lang="ts">
  import Spinner from "../../../lib/components/Spinner.svelte";
</script>

<div style="display: flex; gap: 16px; align-items: center;">
  <Spinner />
  <Spinner size={16} />
  <Spinner size={40} label="Loading sessions" />
</div>
