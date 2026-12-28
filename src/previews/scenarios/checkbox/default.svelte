<script lang="ts">
  import Checkbox from "../../../lib/components/Checkbox.svelte";

  let subscribed = $state(false);
</script>

<Checkbox bind:checked={subscribed} label="Subscribe to run alerts" />
