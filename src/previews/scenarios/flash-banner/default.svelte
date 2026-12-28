<script lang="ts">
  import Button from "../../../lib/components/Button.svelte";
  import FlashBanner from "../../../lib/components/FlashBanner.svelte";
  import { showFlash } from "../../../lib/stores/flash.svelte.js";

  function toast(): void {
    showFlash("Changes saved", { tone: "success" });
  }
</script>

<Button label="Show flash message" onclick={toast} />
<FlashBanner top="44px" />
