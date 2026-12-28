<script lang="ts">
  import Toggle from "../../../lib/components/Toggle.svelte";

  let notifications = $state(true);
</script>

<Toggle bind:checked={notifications} label="Desktop notifications" />
