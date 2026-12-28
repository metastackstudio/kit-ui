<script lang="ts">
  import Button from "../../../lib/components/Button.svelte";
  import SearchInput from "../../../lib/components/SearchInput.svelte";
  import SettingsLayout from "../../../lib/components/SettingsLayout.svelte";
  import SettingsSection from "../../../lib/components/SettingsSection.svelte";

  const categories = [
    { id: "general", label: "General", group: "Account", summary: "Profile and identity" },
    { id: "appearance", label: "Appearance", group: "Workspace", summary: "Theme and density" },
  ];
  let active = $state("general");
  let query = $state("");
  let saved = $state(false);
  const visibleCategories = $derived(
    categories.filter((c) =>
      `${c.label} ${c.group} ${c.summary}`.toLowerCase().includes(query.trim().toLowerCase()),
    ),
  );
  function save(): void {
    saved = true;
  }
</script>

<div style="height: 320px;">
  <SettingsLayout categories={visibleCategories} bind:active>
    {#snippet sidebarHeader()}
      <SearchInput bind:value={query} size="sm" block placeholder="Search settings…" />
      {#if visibleCategories.length === 0}
        <p class="empty">No matching settings</p>
      {/if}
    {/snippet}
    {#snippet panel(id)}
      {#if id === "general"}
        <SettingsSection title="Profile" description="How you appear to others.">
          <p>Profile settings rows.</p>
        </SettingsSection>
      {:else if id === "appearance"}
        <SettingsSection title="Theme">
          <p>Theme settings rows.</p>
        </SettingsSection>
      {/if}
    {/snippet}
    {#snippet footer()}
      <Button label={saved ? "Saved" : "Save changes"} surface="solid" tone="info" onclick={save} />
    {/snippet}
  </SettingsLayout>
</div>
