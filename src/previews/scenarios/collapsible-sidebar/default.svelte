<script lang="ts">
  import CollapsibleSidebar from "../../../lib/components/CollapsibleSidebar.svelte";
  import SidebarToggle from "../../../lib/components/SidebarToggle.svelte";

  let collapsed = $state(false);
  let width = $state(340);
</script>

<div style="height: 260px;">
  <CollapsibleSidebar
    isCollapsed={collapsed}
    showCollapsedStrip
    sidebarWidth={width}
    onSidebarResize={(w) => (width = w)}
    onExpand={() => (collapsed = false)}
  >
    {#snippet sidebar()}
      <header
        style="display: flex; align-items: center; justify-content: space-between; padding: 8px;"
      >
        Sessions
        <SidebarToggle onclick={() => (collapsed = true)} />
      </header>
      <ul style="padding: 8px; margin: 0;">
        <li>Session one</li>
        <li>Session two</li>
      </ul>
    {/snippet}
    <main style="padding: 16px;">Main content</main>
  </CollapsibleSidebar>
</div>
