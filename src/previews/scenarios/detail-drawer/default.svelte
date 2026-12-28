<script lang="ts">
  import Button from "../../../lib/components/Button.svelte";
  import DetailDrawer from "../../../lib/components/DetailDrawer.svelte";

  let open = $state(false);
  const lines = [92, 78, 85, 64, 90, 70];
</script>

<Button label="Open details" onclick={() => (open = true)} />
{#if open}
  <DetailDrawer title="acme/widgets#128" onclose={() => (open = false)}>
    <div class="drawer-body" aria-hidden="true">
      <div class="drawer-summary">
        <span class="skeleton skeleton--avatar"></span>
        <div class="drawer-summary__text">
          <span class="skeleton skeleton--title"></span>
          <span class="skeleton skeleton--meta"></span>
        </div>
        <span class="skeleton skeleton--chip"></span>
      </div>

      {#each lines as width, index (index)}
        <div class="drawer-row">
          <span class="skeleton skeleton--label"></span>
          <div class="drawer-row__lines">
            <span class="skeleton skeleton--line" style:width={`${width}%`}></span>
            {#if index % 2 === 0}
              <span class="skeleton skeleton--line skeleton--muted" style:width={`${width - 22}%`}
              ></span>
            {/if}
          </div>
        </div>
      {/each}

      <div class="drawer-card">
        <span class="skeleton skeleton--line" style:width="42%"></span>
        <span class="skeleton skeleton--line skeleton--muted" style:width="86%"></span>
        <span class="skeleton skeleton--line skeleton--muted" style:width="68%"></span>
      </div>
    </div>
  </DetailDrawer>
{/if}

<style>
  .drawer-body {
    display: flex;
    flex-direction: column;
    gap: var(--space-5);
    padding: var(--space-6);
  }

  .drawer-summary {
    display: flex;
    align-items: center;
    gap: var(--space-4);
    padding-bottom: var(--space-5);
    border-bottom: 1px solid var(--border-muted);
  }

  .drawer-summary__text {
    display: flex;
    flex: 1;
    flex-direction: column;
    gap: var(--space-3);
    min-width: 0;
  }

  .drawer-row {
    display: flex;
    align-items: flex-start;
    gap: var(--space-4);
  }

  .drawer-row__lines {
    display: flex;
    flex: 1;
    flex-direction: column;
    gap: var(--space-2);
    min-width: 0;
  }

  .drawer-card {
    display: flex;
    flex-direction: column;
    gap: var(--space-3);
    padding: var(--space-5);
    border: 1px solid var(--border-muted);
    border-radius: var(--radius-md);
    background: var(--bg-inset);
  }

  .skeleton {
    display: block;
    height: 8px;
    border-radius: var(--radius-sm);
    background: color-mix(in srgb, var(--text-primary) 12%, transparent);
  }

  .skeleton--avatar {
    width: 36px;
    height: 36px;
    flex-shrink: 0;
    border-radius: 50%;
  }

  .skeleton--title {
    width: 58%;
    height: 12px;
  }

  .skeleton--meta {
    width: 36%;
  }

  .skeleton--chip {
    width: 54px;
    height: 20px;
    border-radius: var(--radius-md);
  }

  .skeleton--label {
    width: 64px;
    height: 8px;
    flex-shrink: 0;
    margin-top: 3px;
  }

  .skeleton--line {
    width: 100%;
  }

  .skeleton--muted {
    opacity: 0.55;
  }
</style>
