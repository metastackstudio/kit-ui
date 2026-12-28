<script lang="ts">
  import CollapsibleSidebar from "../../../lib/components/CollapsibleSidebar.svelte";
  import SidebarToggle from "../../../lib/components/SidebarToggle.svelte";

  let collapsed = $state(false);
  let width = $state(240);
  const sessions = ["Fix flaky range picker", "Review queue retries", "Draft release notes"];
</script>

<div class="host">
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
      <div class="sidebar">
        <header class="sidebar__header">
          <span>Sessions</span>
          <SidebarToggle onclick={() => (collapsed = true)} />
        </header>
        <ul class="session-list">
          {#each sessions as session, index (session)}
            <li class:active={index === 0}>
              <span class="session-dot" aria-hidden="true"></span>
              <span class="session-name">{session}</span>
            </li>
          {/each}
        </ul>
      </div>
    {/snippet}

    <main class="dashboard" aria-label="Dashboard preview">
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
        {#each [0, 1, 2, 3] as row (row)}
          <div class="dashboard__row">
            <span class="skeleton skeleton--dot"></span>
            <span class="skeleton skeleton--line" style:width={`${45 + ((row * 13) % 35)}%`}></span>
          </div>
        {/each}
      </div>
    </main>
  </CollapsibleSidebar>
</div>

<style>
  .host {
    height: 300px;
    display: flex;
    overflow: hidden;
    border: 1px solid var(--border-default);
    border-radius: var(--radius-md);
    background: var(--bg-primary);
  }

  .sidebar {
    display: flex;
    flex-direction: column;
    min-height: 0;
    height: 100%;
  }

  .sidebar__header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--space-3);
    padding: var(--space-3) var(--space-4);
    border-bottom: 1px solid var(--border-muted);
    color: var(--text-primary);
    font-size: var(--font-size-sm);
    font-weight: 600;
  }

  .session-list {
    display: flex;
    flex-direction: column;
    gap: 2px;
    margin: 0;
    padding: var(--space-2);
    list-style: none;
    overflow-y: auto;
  }

  .session-list li {
    display: flex;
    align-items: center;
    gap: var(--space-3);
    padding: var(--space-2) var(--space-3);
    border-radius: var(--radius-sm);
    color: var(--text-secondary);
    font-size: var(--font-size-xs);
  }

  .session-list li.active {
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

  .session-name {
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .dashboard {
    display: flex;
    flex-direction: column;
    gap: var(--space-5);
    padding: var(--space-6);
    min-width: 0;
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
