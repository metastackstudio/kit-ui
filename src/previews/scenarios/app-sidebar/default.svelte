<script lang="ts">
  import FileTextIcon from "@lucide/svelte/icons/file-text";
  import HouseIcon from "@lucide/svelte/icons/house";
  import AppSidebar from "../../../lib/components/AppSidebar.svelte";
  import ThemeToggle from "../../../lib/components/ThemeToggle.svelte";
  import type { SidebarGroup } from "../../../lib/components/app-sidebar.js";

  // The preview stubs navigation with hash routes so links stay on the docs
  // page instead of navigating to the docs home or a missing route.
  const groups: SidebarGroup[] = [
    {
      label: null,
      sections: [{ id: "home", label: "Home", href: "#/home", icon: HouseIcon, viewRuns: [] }],
    },
    {
      label: "Workspace",
      sections: [
        {
          id: "reports",
          label: "Reports",
          href: "#/reports/overview",
          icon: FileTextIcon,
          viewRuns: [
            {
              heading: null,
              views: [
                { id: "overview", label: "Overview", href: "#/reports/overview" },
                { id: "history", label: "History", href: "#/reports/history" },
              ],
            },
          ],
        },
      ],
    },
  ];

  let route = $state("reports/overview");
  const parts = $derived(route.split("/"));
  const where = $derived({ section: parts[0] ?? null, view: parts[1] ?? null });
  const page = $derived(`/${route}`);
  const currentSection = $derived(
    groups.flatMap((group) => group.sections).find((section) => section.id === where.section),
  );
  const currentView = $derived(
    currentSection?.viewRuns.flatMap((run) => run.views).find((view) => view.id === where.view),
  );

  function followLinks(node: HTMLElement): () => void {
    function follow(event: MouseEvent): void {
      const modified = event.metaKey || event.ctrlKey || event.shiftKey || event.altKey;
      if (event.defaultPrevented || event.button !== 0 || modified) return;
      const anchor = event.target instanceof Element ? event.target.closest("a") : null;
      const href = anchor?.getAttribute("href");
      if (!href?.startsWith("#/")) return;
      event.preventDefault();
      route = href.slice(2);
    }
    node.addEventListener("click", follow);
    return () => node.removeEventListener("click", follow);
  }
</script>

<div class="app" {@attach followLinks}>
  <AppSidebar {groups} location={where} {page} storageKey="acme-sidebar">
    {#snippet brand({ rail })}<a href="#/home">{rail ? "A" : "Acme"}</a>{/snippet}
    {#snippet narrowBar()}<span>{currentSection?.label ?? ""}</span>{/snippet}
    {#snippet footer({ rail })}<ThemeToggle size={rail ? "md" : "sm"} />{/snippet}
  </AppSidebar>
  <main>
    <h3>{currentSection?.label ?? ""}</h3>
    <p>
      {#if currentView}
        Viewing {currentView.label}.
      {:else if where.section === "home"}
        Sample home page.
      {:else}
        Choose a view from the navigation.
      {/if}
    </p>
  </main>
</div>

<style>
  .app {
    display: flex;
    flex-direction: column;
    height: 360px;
    min-height: 0;
    overflow: hidden;
    border: 1px solid var(--border-default);
    border-radius: var(--radius-md);
    background: var(--bg-primary);
  }

  .app > main {
    flex: 1;
    min-width: 0;
    min-height: 0;
    padding: var(--space-7);
    overflow: auto;
  }
</style>
