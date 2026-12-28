<script lang="ts">
  import { isHarnessIconId } from "../../../lib/components/harness-icon.js";
  import HarnessIcon from "../../../lib/components/HarnessIcon.svelte";

  const session = { agent: "claude", agentLabel: "Claude" };
</script>

<div style="display: flex; gap: 12px; align-items: center;">
  <HarnessIcon harness="claude" />
  <HarnessIcon harness="openai" size={20} />
  {#if isHarnessIconId(session.agent)}
    <HarnessIcon harness={session.agent} size={14} decorative />
  {/if}
  {session.agentLabel}
</div>
