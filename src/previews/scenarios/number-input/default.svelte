<script lang="ts">
  import NumberInput from "../../../lib/components/NumberInput.svelte";

  let timeout = $state<number | null>(30);
  let ratio = $state<number | null>(0.5);
</script>

<label for="timeout">Timeout in seconds</label>
<NumberInput id="timeout" bind:value={timeout} min={1} max={3600} invalid={timeout === null}>
  {#snippet suffix()}sec{/snippet}
</NumberInput>

<NumberInput bind:value={ratio} min={0} max={1} step={0.1} ariaLabel="Ratio" />

<!-- Shows and accepts "0,5" -->
<NumberInput bind:value={ratio} min={0} max={1} step={0.1} locale="de-DE" ariaLabel="Ratio" />
