<script lang="ts">
  import Button from "../../../lib/components/Button.svelte";
  import KbdBadge from "../../../lib/components/KbdBadge.svelte";
  import SelectDropdown from "../../../lib/components/SelectDropdown.svelte";
  import ThemeToggle from "../../../lib/components/ThemeToggle.svelte";
  import TopBar from "../../../lib/components/TopBar.svelte";
  import type { TopBarTab } from "../../../lib/components/top-bar.js";

  const tabs: TopBarTab[] = [
    { id: "activity", label: "Activity" },
    { id: "pulls", label: "Pulls" },
    { id: "issues", label: "Issues" },
  ];
  let active = $state("activity");
  let repo = $state("kenn-io/forge");
  const repoOptions = [
    { value: "kenn-io/forge", label: "kenn-io/forge" },
    { value: "kenn-io/agentsview", label: "kenn-io/agentsview" },
  ];
  function navigate(_id: string): void {}
  function setRepo(value: string): void {
    repo = value;
  }
  function openPalette(): void {}
</script>

<TopBar {tabs} bind:active onchange={navigate}>
  {#snippet left()}
    <strong>Forge</strong>
    <SelectDropdown value={repo} options={repoOptions} onchange={setRepo} />
  {/snippet}
  {#snippet search()}
    <button class="search-hint" onclick={openPalette}>
      Search <KbdBadge keys={["⌘", "K"]} />
    </button>
  {/snippet}
  {#snippet right()}
    <Button label="Sync" size="sm" />
    <ThemeToggle />
  {/snippet}
</TopBar>
