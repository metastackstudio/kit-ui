<script lang="ts">
  import FileTextIcon from "@lucide/svelte/icons/file-text";
  import HouseIcon from "@lucide/svelte/icons/house";
  import AppSidebar from "../../../lib/components/AppSidebar.svelte";
  import ThemeToggle from "../../../lib/components/ThemeToggle.svelte";
  import type { SidebarGroup } from "../../../lib/components/app-sidebar.js";

  const groups: SidebarGroup[] = [
    {
      label: null,
      sections: [{ id: "home", label: "Home", href: "/", icon: HouseIcon, viewRuns: [] }],
    },
    {
      label: "Workspace",
      sections: [
        {
          id: "reports",
          label: "Reports",
          href: "/reports",
          icon: FileTextIcon,
          viewRuns: [
            {
              heading: null,
              views: [
                { id: "overview", label: "Overview", href: "/reports" },
                { id: "history", label: "History", href: "/reports/history" },
              ],
            },
          ],
        },
      ],
    },
  ];
</script>

<div class="app">
  <AppSidebar
    {groups}
    location={{ section: "reports", view: "overview" }}
    page="/reports"
    storageKey="acme-sidebar"
  >
    {#snippet brand({ rail })}<a href="/">{rail ? "A" : "Acme"}</a>{/snippet}
    {#snippet narrowBar()}<span>Reports</span>{/snippet}
    {#snippet footer({ rail })}<ThemeToggle size={rail ? "md" : "sm"} />{/snippet}
  </AppSidebar>
  <main>…</main>
</div>

<style>
  .app {
    display: flex;
    min-height: 100vh;
  }

  .app > main {
    flex: 1;
    min-width: 0;
  }

  @media (max-width: 900px) {
    .app {
      flex-direction: column;
    }
  }
</style>
