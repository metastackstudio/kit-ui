<script lang="ts">
  import ThemePicker from "../../../lib/components/ThemePicker.svelte";

  let theme = $state<string | null>("quiet");
</script>

<ThemePicker value={theme} onchange={(name) => (theme = name)} />
