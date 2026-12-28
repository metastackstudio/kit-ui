<script lang="ts">
  import SplitResizeHandle from "../../../lib/components/SplitResizeHandle.svelte";
  import type { SplitResizeEvent } from "../../../lib/components/split-resize.js";

  let committed = $state(280);
  let drag = $state<number | null>(null);
  let startWidth = 0;
  const width = $derived(drag ?? committed);

  const clamp = (event: SplitResizeEvent) => Math.max(200, Math.min(600, startWidth + event.delta));
</script>

<div class="demo">
  <p class="hint">
    Drag the thin divider between the panes, or focus it and press <kbd>←</kbd>/<kbd>→</kbd>. The
    handle reports deltas; the panes apply and clamp them.
  </p>
  <div class="split">
    <div class="pane" style:width="{width}px">
      <span class="pane__title">File tree</span>
      <span class="pane__meta">{width}px</span>
    </div>
    <SplitResizeHandle
      ariaLabel="Resize left pane"
      orientation="horizontal"
      ariaValueMin={200}
      ariaValueMax={600}
      ariaValueNow={width}
      onResizeStart={() => (startWidth = width)}
      onResize={(event) => (drag = clamp(event))}
      onResizeEnd={(event) => {
        committed = clamp(event);
        drag = null;
      }}
    />
    <div class="pane pane--rest">
      <span class="pane__title">Editor</span>
      <span class="pane__meta">remaining width</span>
    </div>
  </div>
</div>

<style>
  .demo {
    display: flex;
    flex-direction: column;
    gap: var(--space-4);
    width: min(100%, 560px);
  }

  .hint {
    margin: 0;
    color: var(--text-secondary);
    font-size: var(--font-size-sm);
  }

  kbd {
    padding: 1px var(--space-2);
    border: 1px solid var(--border-default);
    border-radius: var(--radius-sm);
    background: var(--bg-inset);
    font-family: var(--font-mono);
    font-size: var(--font-size-xs);
  }

  .split {
    display: flex;
    height: 180px;
    overflow: hidden;
    border: 1px solid var(--border-default);
    border-radius: var(--radius-md);
    background: var(--bg-primary);
  }

  .pane {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: var(--space-2);
    flex-shrink: 0;
    min-width: 0;
    background: var(--bg-surface);
  }

  .pane--rest {
    flex: 1;
    background: var(--bg-inset);
  }

  .pane__title {
    color: var(--text-primary);
    font-size: var(--font-size-sm);
    font-weight: 600;
  }

  .pane__meta {
    color: var(--text-muted);
    font-family: var(--font-mono);
    font-size: var(--font-size-xs);
  }
</style>
