<script lang="ts">
  import Button from "../../../lib/components/Button.svelte";
  import CommandPalette from "../../../lib/components/CommandPalette.svelte";
  import type { PaletteCommand } from "../../../lib/components/command-palette.js";

  let open = $state(false);
  let ran = $state("");
  const commands: PaletteCommand[] = [
    { id: "new", label: "New session", section: "Sessions", combo: "mod+n" },
    { id: "theme", label: "Toggle theme", section: "View", keywords: "dark light" },
  ];
  const recent: string[] = ["new"];

  function run(command: PaletteCommand): void {
    ran = command.label;
  }
</script>

<Button label="Open command palette" onclick={() => (open = true)} />
<p role="status">Last command: {ran || "none"}</p>
<CommandPalette bind:open {commands} recentIds={recent} onrun={run} />
