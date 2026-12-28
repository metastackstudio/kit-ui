<script lang="ts">
  import Calendar from "../../../lib/components/Calendar.svelte";
  import { periodBounds, todayStr } from "../../../lib/components/date-range.js";

  let picked = $state(todayStr());
  let month = $state(todayStr());
</script>

<Calendar
  bind:month
  selected={{ from: picked, to: picked }}
  onpick={(date) => (picked = date)}
  maxDate={todayStr()}
/>
