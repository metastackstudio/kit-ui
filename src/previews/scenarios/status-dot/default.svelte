<script lang="ts">
  import StatusDot from "../../../lib/components/StatusDot.svelte";
  import type { StatusDotStatus } from "../../../lib/components/status-dot.js";
</script>

<StatusDot status="working" label="Agent is writing" />
<StatusDot status="waiting" label="Waiting for your input" />
<StatusDot status="working" label="Agent is writing" animated />
<StatusDot status="stale" size={8} />
