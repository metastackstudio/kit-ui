<script lang="ts">
  import CopyCommand from "../../../lib/components/CopyCommand.svelte";
</script>

<CopyCommand command={["git status", "git log"]} />
