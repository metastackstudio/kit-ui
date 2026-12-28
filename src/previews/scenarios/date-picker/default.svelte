<script lang="ts">
  import DatePicker from "../../../lib/components/DatePicker.svelte";
  let start = $state<string | null>("2026-09-07");
</script>

<DatePicker value={start} onchange={(date) => (start = date)} ariaLabel="Start date" />
