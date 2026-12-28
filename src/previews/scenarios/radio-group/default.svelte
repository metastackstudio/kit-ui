<script lang="ts">
  import RadioGroup from "../../../lib/components/RadioGroup.svelte";

  let channel = $state("stable");
</script>

<RadioGroup
  legend="Update channel"
  options={[
    { value: "stable", label: "Stable" },
    { value: "beta", label: "Beta" },
    { value: "nightly", label: "Nightly" },
  ]}
  bind:value={channel}
/>
