<script lang="ts">
  import BottomDock from "../../../lib/components/BottomDock.svelte";
  import Button from "../../../lib/components/Button.svelte";
  import SegmentedControl from "../../../lib/components/SegmentedControl.svelte";

  let open = $state(true);
  let tab = $state("review");
  const tabs = [
    { value: "review", label: "Review" },
    { value: "log", label: "Log" },
    { value: "prompt", label: "Prompt" },
  ];
  const detailRows = Array.from({ length: 12 }, (_, index) => index + 1);
</script>

<div class="workspace">
  <main>
    <div class="workspace-bar">
      <strong>Pull request #42</strong>
      <span class="workspace-meta">acme/widgets · review</span>
    </div>
    <div class="workspace-grid" aria-hidden="true">
      {#each Array.from({ length: 3 }) as _, index (index)}
        <div class="workspace-card">
          <span class="skeleton skeleton--title"></span>
          <span class="skeleton skeleton--line"></span>
          <span class="skeleton skeleton--line skeleton--short"></span>
        </div>
      {/each}
    </div>
    {#if !open}
      <div class="workspace-reopen">
        <Button size="sm" label="Open dock" onclick={() => (open = true)} />
      </div>
    {/if}
  </main>
  <BottomDock
    class="preview-dock"
    {open}
    ariaLabel="Review details"
    initialHeight="260px"
    minHeight="180px"
    maxHeight="360px"
    onclose={() => (open = false)}
  >
    {#snippet header()}
      <SegmentedControl
        options={tabs}
        value={tab}
        onchange={(value) => (tab = value)}
        ariaLabel="Review detail view"
      />
    {/snippet}

    <div class="detail-body">
      {#each detailRows as row (row)}
        <div class="detail-row">
          <span class="skeleton skeleton--avatar" aria-hidden="true"></span>
          <div class="detail-lines">
            <span class="skeleton skeleton--line" style:width={`${45 + ((row * 17) % 40)}%`}></span>
            <span
              class="skeleton skeleton--line skeleton--muted"
              style:width={`${30 + ((row * 11) % 50)}%`}
            ></span>
          </div>
          <span class="detail-time">12:{String(row * 4).padStart(2, "0")}</span>
        </div>
      {/each}
    </div>

    {#snippet footer()}
      <Button size="sm" label="Rerun" />
    {/snippet}
  </BottomDock>
</div>

<style>
  .workspace {
    display: flex;
    flex-direction: column;
    height: 420px;
    overflow: hidden;
    border: 1px solid var(--border-default);
    border-radius: var(--radius-md);
    background: var(--bg-primary);
  }

  .workspace :global(.preview-dock) {
    border-right: 0;
    border-bottom: 0;
    border-left: 0;
    border-radius: 0 0 var(--radius-md) var(--radius-md);
  }

  .workspace > main {
    flex: 1;
    min-height: 0;
    padding: var(--space-6);
    overflow: hidden;
    background: var(--bg-surface);
  }

  .workspace-bar {
    display: flex;
    align-items: baseline;
    gap: var(--space-4);
    margin-bottom: var(--space-5);
  }

  .workspace-reopen {
    display: flex;
    justify-content: flex-end;
    margin-top: var(--space-5);
  }

  .workspace-meta {
    color: var(--text-muted);
    font-size: var(--font-size-xs);
  }

  .workspace-grid {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: var(--space-4);
  }

  .workspace-card {
    display: flex;
    flex-direction: column;
    gap: var(--space-3);
    padding: var(--space-4);
    border: 1px solid var(--border-muted);
    border-radius: var(--radius-sm);
    background: var(--bg-inset);
  }

  .detail-body {
    display: flex;
    flex-direction: column;
    gap: var(--space-4);
    padding: var(--space-5) var(--space-6);
  }

  .detail-row {
    display: flex;
    align-items: center;
    gap: var(--space-4);
    min-width: 0;
  }

  .detail-lines {
    display: flex;
    flex: 1;
    flex-direction: column;
    gap: var(--space-2);
    min-width: 0;
  }

  .detail-time {
    flex-shrink: 0;
    color: var(--text-muted);
    font-family: var(--font-mono);
    font-size: var(--font-size-2xs);
  }

  .skeleton {
    display: block;
    height: 8px;
    border-radius: var(--radius-sm);
    background: color-mix(in srgb, var(--text-primary) 12%, transparent);
  }

  .skeleton--title {
    width: 45%;
    height: 10px;
  }

  .skeleton--line {
    width: 100%;
  }

  .skeleton--short {
    width: 65%;
  }

  .skeleton--muted {
    opacity: 0.55;
  }

  .skeleton--avatar {
    width: 24px;
    height: 24px;
    flex-shrink: 0;
    border-radius: 50%;
  }
</style>
