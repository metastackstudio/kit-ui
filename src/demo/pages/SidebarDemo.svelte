<script lang="ts">
  import { Checkbox, CollapsibleSidebar, SidebarToggle } from "../../lib/index.js";
  import DemoSection from "../DemoSection.svelte";

  let collapsed = $state(false);
  let width = $state(220);
  let overlayForced = $state(false);
  let overlayCollapsed = $state(false);

  const sessions = ["Fix flaky range picker", "Review queue retries", "Draft release notes"];
</script>

{#snippet sessionList()}
  <ul class="fake-list">
    {#each sessions as session, index (session)}
      <li class:active={index === 0}>
        <span class="session-dot" aria-hidden="true"></span>
        {session}
      </li>
    {/each}
  </ul>
{/snippet}

{#snippet dashboard(label: string)}
  <div class="dashboard" aria-label={label}>
    <div class="dashboard__header">
      <span class="skeleton skeleton--heading"></span>
      <span class="skeleton skeleton--pill"></span>
    </div>
    <div class="dashboard__cards">
      {#each [0, 1, 2] as card (card)}
        <div class="dashboard__card">
          <span class="skeleton skeleton--label"></span>
          <span class="skeleton skeleton--value"></span>
          <span class="skeleton skeleton--line"></span>
        </div>
      {/each}
    </div>
    <div class="dashboard__rows">
      {#each [0, 1, 2] as row (row)}
        <div class="dashboard__row">
          <span class="skeleton skeleton--dot"></span>
          <span class="skeleton skeleton--line" style:width={`${45 + ((row * 15) % 35)}%`}></span>
        </div>
      {/each}
    </div>
  </div>
{/snippet}

<DemoSection
  title="Collapsible, resizable sidebar"
  description="Drag the divider (or focus it and use arrow keys) to resize within min/max; collapse to a thin strip with an expand toggle. The committed width comes back through onSidebarResize so the app can persist it."
  code={`<CollapsibleSidebar
  isCollapsed={collapsed}
  showCollapsedStrip
  sidebarWidth={width}
  minSidebarWidth={160}
  maxSidebarWidth={360}
  onSidebarResize={(w) => (width = w)}
  onExpand={() => (collapsed = false)}
>
  {#snippet sidebar()}…{/snippet}
  <main>…</main>
</CollapsibleSidebar>`}
>
  <div class="sidebar-host">
    <CollapsibleSidebar
      isCollapsed={collapsed}
      showCollapsedStrip
      sidebarWidth={width}
      minSidebarWidth={160}
      maxSidebarWidth={360}
      onSidebarResize={(w) => (width = w)}
      onExpand={() => (collapsed = false)}
    >
      {#snippet sidebar()}
        <div class="pane pane--sidebar">
          <div class="pane-header">
            <span>Sessions</span>
            <SidebarToggle
              state="expanded"
              onclick={() => (collapsed = true)}
              class="kit-sidebar-toggle--push"
            />
          </div>
          {@render sessionList()}
        </div>
      {/snippet}
      <div class="pane pane--main">
        {@render dashboard("Dashboard preview")}
      </div>
    </CollapsibleSidebar>
  </div>
  <p class="readout">Sidebar width: <code>{width}px</code></p>
</DemoSection>

<DemoSection
  title="Host-driven overlay"
  description="overlayOnNarrow keys the floating overlay on the viewport (below 900px). When the app's narrow signal is a measured container width instead — embedded panes, split-pane hosts — pass the overlay prop and kit applies the same kit-sidebar-layout--overlay presentation; no app-side CSS copy."
  code={`<CollapsibleSidebar overlay={containerWidth < 500} isCollapsed={collapsed} …>
  {#snippet sidebar()}…{/snippet}
  <main>…</main>
</CollapsibleSidebar>`}
>
  <div class="overlay-switch">
    <Checkbox bind:checked={overlayForced}>
      Force <code>overlay</code> (host signal says narrow)
    </Checkbox>
  </div>
  <div class="sidebar-host sidebar-host--overlay">
    <CollapsibleSidebar
      isCollapsed={overlayCollapsed}
      showCollapsedStrip
      overlay={overlayForced || undefined}
      sidebarWidth={200}
      minSidebarWidth={160}
      maxSidebarWidth={360}
      onExpand={() => (overlayCollapsed = false)}
    >
      {#snippet sidebar()}
        <div class="pane pane--sidebar">
          <div class="pane-header">
            <span>Sessions</span>
            <SidebarToggle
              state="expanded"
              onclick={() => (overlayCollapsed = true)}
              class="kit-sidebar-toggle--push"
            />
          </div>
          {@render sessionList()}
        </div>
      {/snippet}
      <div class="pane pane--main">
        {@render dashboard("Overlay preview")}
      </div>
    </CollapsibleSidebar>
  </div>
  <p class="readout">overlay: <code>{overlayForced ? "true" : "undefined"}</code></p>
</DemoSection>

<DemoSection
  title="SidebarToggle"
  description="The standalone toggle button, also usable in app headers."
  code={`<SidebarToggle state={collapsed ? "collapsed" : "expanded"} onclick={toggle} />`}
>
  <SidebarToggle
    state={collapsed ? "collapsed" : "expanded"}
    onclick={() => (collapsed = !collapsed)}
  />
  <span>collapsed: <code>{collapsed}</code></span>
</DemoSection>

<style>
  .sidebar-host {
    width: 100%;
    height: 260px;
    display: flex;
    border: var(--border-width) solid var(--border-muted);
    border-radius: var(--radius-md);
    overflow: hidden;
  }

  .sidebar-host--overlay {
    height: 220px;
  }

  .overlay-switch {
    margin-bottom: var(--space-4);
  }

  .readout {
    flex-basis: 100%;
    margin: 0;
    color: var(--text-muted);
    font-size: var(--font-size-sm);
  }

  .pane {
    display: flex;
    flex-direction: column;
    min-height: 0;
    flex: 1;
  }

  .pane-header {
    display: flex;
    align-items: center;
    gap: var(--space-3);
    padding: var(--space-3) var(--space-4);
    font-weight: 600;
    border-bottom: 1px solid var(--border-muted);
  }

  .fake-list {
    list-style: none;
    margin: 0;
    padding: var(--space-2);
    display: flex;
    flex-direction: column;
    gap: 2px;
  }

  .fake-list li {
    display: flex;
    align-items: center;
    gap: var(--space-3);
    padding: var(--space-2) var(--space-3);
    border-radius: var(--radius-sm);
    color: var(--text-secondary);
    font-size: var(--font-size-sm);
  }

  .fake-list li:hover,
  .fake-list li.active {
    background: var(--bg-surface-hover);
    color: var(--text-primary);
  }

  .session-dot {
    width: 6px;
    height: 6px;
    flex-shrink: 0;
    border-radius: 50%;
    background: var(--accent-green);
  }

  .pane--main {
    align-items: stretch;
    justify-content: flex-start;
  }

  .dashboard {
    display: flex;
    flex-direction: column;
    gap: var(--space-5);
    padding: var(--space-6);
    min-width: 0;
    min-height: 0;
    overflow: hidden;
  }

  .dashboard__header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--space-4);
  }

  .dashboard__cards {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: var(--space-4);
  }

  .dashboard__card {
    display: flex;
    flex-direction: column;
    gap: var(--space-3);
    padding: var(--space-4);
    border: 1px solid var(--border-muted);
    border-radius: var(--radius-sm);
    background: var(--bg-surface);
  }

  .dashboard__rows {
    display: flex;
    flex-direction: column;
    gap: var(--space-3);
    padding: var(--space-4);
    border: 1px solid var(--border-muted);
    border-radius: var(--radius-sm);
    background: var(--bg-surface);
  }

  .dashboard__row {
    display: flex;
    align-items: center;
    gap: var(--space-3);
  }

  .skeleton {
    display: block;
    height: 8px;
    border-radius: var(--radius-sm);
    background: color-mix(in srgb, var(--text-primary) 11%, transparent);
  }

  .skeleton--heading {
    width: 120px;
    height: 12px;
  }

  .skeleton--pill {
    width: 52px;
    height: 18px;
    border-radius: var(--radius-md);
  }

  .skeleton--label {
    width: 40%;
  }

  .skeleton--value {
    width: 62%;
    height: 18px;
  }

  .skeleton--line {
    width: 100%;
  }

  .skeleton--dot {
    width: 18px;
    height: 18px;
    flex-shrink: 0;
    border-radius: 50%;
  }
</style>
