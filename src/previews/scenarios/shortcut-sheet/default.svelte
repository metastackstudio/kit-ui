<script lang="ts">
  import Button from "../../../lib/components/Button.svelte";
  import ShortcutSheet from "../../../lib/components/ShortcutSheet.svelte";

  let open = $state(false);
</script>

<Button label="Show keyboard shortcuts" onclick={() => (open = true)} />
{#if open}
  <ShortcutSheet
    onclose={() => (open = false)}
    groups={[
      {
        title: "Navigation",
        items: [
          { label: "Open command palette", keys: ["Ctrl", "K"] },
          { label: "Find in session", keys: ["Ctrl", "F"], alternate: ["/"] },
        ],
      },
    ]}
  />
{/if}
