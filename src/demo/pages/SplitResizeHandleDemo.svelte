<script lang="ts">
  import { SplitResizeHandle, type SplitResizeEvent } from "../../lib/index.js";
  import DemoSection from "../DemoSection.svelte";

  let committedWidth = $state(200);
  let dragWidth = $state<number | null>(null);
  let startWidth = 0;
  const width = $derived(dragWidth ?? committedWidth);

  let committedRightWidth = $state(200);
  let dragRightWidth = $state<number | null>(null);
  let startRightWidth = 0;
  const rightWidth = $derived(dragRightWidth ?? committedRightWidth);

  let committedHeight = $state(88);
  let dragHeight = $state<number | null>(null);
  let startHeight = 0;
  const height = $derived(dragHeight ?? committedHeight);

  function clampWidth(event: SplitResizeEvent): number {
    return Math.max(120, Math.min(400, startWidth + event.delta));
  }

  function clampHeight(event: SplitResizeEvent): number {
    return Math.max(56, Math.min(160, startHeight + event.delta));
  }

  function clampRightWidth(event: SplitResizeEvent): number {
    return Math.max(120, Math.min(400, startRightWidth - event.delta));
  }
</script>

<DemoSection
  title="Split resize handle"
  description="A keyboard-accessible divider for horizontal or vertical pane layouts. Drag the line between panes, or focus it and press the matching arrow keys (24px steps). The handle only reports deltas; the panes own and clamp their dimensions."
  code={`<SplitResizeHandle
  ariaLabel="Resize left pane"
  orientation="horizontal"
  ariaValueMin={120}
  ariaValueMax={400}
  ariaValueNow={width}
  onResizeStart={() => (startWidth = width)}
  onResize={(e) => (dragWidth = clampWidth(e))}
  onResizeEnd={(e) => { committedWidth = clampWidth(e); dragWidth = null; }}
/>`}
>
  <p class="hint">
    Drag the 1px divider, or focus it with Tab and press the arrow keys. Hover or drag highlights
    the active line.
  </p>

  <div class="example">
    <p class="example__label">
      <strong>Leading pane</strong> · <code>edge="start"</code> · drag the divider or press ←/→
    </p>
    <div class="split-host split-host--horizontal" data-testid="horizontal-split">
      <div class="split-pane" style:width="{width}px">
        <span class="pane-title">Navigation</span>
        <span class="pane-meta">{width}px</span>
      </div>
      <SplitResizeHandle
        ariaLabel="Resize left pane"
        orientation="horizontal"
        ariaValueMin={120}
        ariaValueMax={400}
        ariaValueNow={width}
        onResizeStart={() => (startWidth = width)}
        onResize={(e) => (dragWidth = clampWidth(e))}
        onResizeEnd={(e) => {
          committedWidth = clampWidth(e);
          dragWidth = null;
        }}
      />
      <div class="split-pane split-pane--rest">
        <span class="pane-title">Editor</span>
        <span class="pane-meta">remaining width</span>
      </div>
    </div>
  </div>

  <div class="example">
    <p class="example__label">
      <strong>Trailing pane</strong> · <code>edge="end"</code> · the divider follows the right pane
    </p>
    <div class="split-host split-host--horizontal">
      <div class="split-pane split-pane--rest">
        <span class="pane-title">Editor</span>
        <span class="pane-meta">remaining width</span>
      </div>
      <SplitResizeHandle
        ariaLabel="Resize right pane"
        edge="end"
        ariaValueMin={120}
        ariaValueMax={400}
        ariaValueNow={rightWidth}
        onResizeStart={() => (startRightWidth = rightWidth)}
        onResize={(e) => (dragRightWidth = clampRightWidth(e))}
        onResizeEnd={(e) => {
          committedRightWidth = clampRightWidth(e);
          dragRightWidth = null;
        }}
      />
      <div class="split-pane" style:width="{rightWidth}px">
        <span class="pane-title">Inspector</span>
        <span class="pane-meta">{rightWidth}px</span>
      </div>
    </div>
  </div>

  <div class="example">
    <p class="example__label">
      <strong>Vertical split</strong> · drag the horizontal divider or press ↑/↓
    </p>
    <div class="split-host split-host--vertical" data-testid="vertical-split">
      <div class="split-pane" style:height="{height}px">
        <span class="pane-title">Preview</span>
        <span class="pane-meta">{height}px</span>
      </div>
      <SplitResizeHandle
        ariaLabel="Resize top pane"
        orientation="vertical"
        ariaValueMin={56}
        ariaValueMax={160}
        ariaValueNow={height}
        onResizeStart={() => (startHeight = height)}
        onResize={(e) => (dragHeight = clampHeight(e))}
        onResizeEnd={(e) => {
          committedHeight = clampHeight(e);
          dragHeight = null;
        }}
      />
      <div class="split-pane split-pane--rest">
        <span class="pane-title">Console</span>
        <span class="pane-meta">remaining height</span>
      </div>
    </div>
  </div>
</DemoSection>

<style>
  .hint {
    flex-basis: 100%;
    margin: 0;
    color: var(--text-secondary);
    font-size: var(--font-size-sm);
  }

  .example {
    display: flex;
    flex-direction: column;
    gap: var(--space-3);
    width: 100%;
  }

  .example__label {
    margin: 0;
    color: var(--text-secondary);
    font-size: var(--font-size-xs);
  }

  .example__label code {
    font-family: var(--font-mono);
    font-size: var(--font-size-xs);
  }

  .split-host {
    width: 100%;
    height: 180px;
    display: flex;
    background: var(--bg-primary);
    border: var(--border-width) solid var(--border-muted);
    border-radius: var(--radius-md);
    overflow: hidden;
  }

  .split-host--horizontal {
    flex-direction: row;
  }

  .split-host--vertical {
    flex-direction: column;
    max-width: 340px;
  }

  .split-pane {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: var(--space-1);
    flex-shrink: 0;
    min-width: 0;
    min-height: 0;
    background: var(--bg-surface);
    color: var(--text-secondary);
    font-size: var(--font-size-sm);
  }

  .split-pane--rest {
    flex: 1;
    background: var(--bg-inset);
  }

  .pane-title {
    color: var(--text-primary);
    font-weight: 600;
  }

  .pane-meta {
    color: var(--text-muted);
    font-family: var(--font-mono);
    font-size: var(--font-size-xs);
  }
</style>
