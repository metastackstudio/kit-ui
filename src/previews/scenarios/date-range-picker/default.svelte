<script lang="ts">
  import DateRangePicker from "../../../lib/components/DateRangePicker.svelte";
  import { resolveRange } from "../../../lib/components/date-range.js";
  import type { RangeSelection } from "../../../lib/components/date-range.js";

  let selection = $state.raw<RangeSelection>({ mode: "relative", days: 30 });
  const earliestDate = "2025-01-01";
  const range = $derived(resolveRange(selection, earliestDate));
</script>

<DateRangePicker {selection} onSelect={(sel) => (selection = sel)} {earliestDate} />
<p role="status">{range.from} to {range.to}</p>
