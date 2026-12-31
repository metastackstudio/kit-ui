<script lang="ts">
  import { onDestroy } from "svelte";
  import { createPendingActions, pendingKey, type PendingKey } from "../../lib/index.js";
  import DemoSection from "../DemoSection.svelte";

  const pending = createPendingActions();
  onDestroy(() => pending.destroy());
  const rows = ["North", "South"];
  const key = (row: string): PendingKey => ["demo", "save", row];
  let announcement = $state("");
  function save(row: string) {
    void pending.run(key(row), () => new Promise<void>((resolve) => setTimeout(resolve, 300)), {
      onSuccess: () => {
        announcement = `${row} saved.`;
      },
    });
  }
</script>

<DemoSection
  title="Pending actions"
  description="Each row guards its own save immediately. The decorative indicator has a delayed reveal and minimum dwell."
  code={`const pending = createPendingActions();\nawait pending.run(["projects", "save", id], save, { onSuccess: apply });`}
>
  <div class="kit-pending-demo" data-testid="pending-demo">
    {#each rows as row (row)}
      {@const state = $pending.get(pendingKey(key(row)))}
      <div class="kit-pending-demo__row">
        <span>{row}</span>
        <button type="button" aria-disabled={state?.inFlight ?? false} onclick={() => save(row)}>
          Save {row}
          {#if state?.visible}<span aria-hidden="true" data-testid={`indicator-${row}`}>
              ●
            </span>{/if}
        </button>
      </div>
    {/each}
    <p role="status">{announcement}</p>
  </div>
</DemoSection>

<style>
  .kit-pending-demo {
    display: grid;
    gap: var(--space-2);
  }
  .kit-pending-demo__row {
    display: flex;
    align-items: center;
    gap: var(--space-4);
  }
</style>
