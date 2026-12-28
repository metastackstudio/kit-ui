<script lang="ts">
  import ColorInput from "../../../lib/components/ColorInput.svelte";

  let accent = $state("#0072b2");
  const swatches = [
    { value: "#0072b2", label: "Blue" },
    { value: "#e69f00", label: "Orange" },
  ];
</script>

<ColorInput bind:value={accent} ariaLabel="Accent color" {swatches} />
