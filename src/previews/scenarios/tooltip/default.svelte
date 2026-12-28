<script lang="ts">
  import Button from "../../../lib/components/Button.svelte";
  import Tooltip from "../../../lib/components/Tooltip.svelte";
</script>

<div class="demo">
  <div class="row">
    <Tooltip text="Rebases and fast-forwards the branch">
      <Button size="sm" label="Update branch" />
    </Tooltip>
  </div>
  <div class="row">
    <Tooltip text="Anchor the bubble to the trigger's start edge" align="start">
      <Button size="sm" label="align=start" />
    </Tooltip>
    <Tooltip text="Center the bubble under the trigger" align="center">
      <Button size="sm" label="align=center" />
    </Tooltip>
    <Tooltip text="Anchor the bubble to the trigger's end edge" align="end">
      <Button size="sm" label="align=end" />
    </Tooltip>
    <Tooltip text="Place the bubble beside the trigger" side="right">
      <Button size="sm" label="side=right" />
    </Tooltip>
  </div>
</div>

<style>
  .demo {
    display: flex;
    flex-direction: column;
    gap: var(--space-5);
  }

  .row {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--space-4);
  }
</style>
