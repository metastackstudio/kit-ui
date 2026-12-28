<script lang="ts">
  import Button from "../../../lib/components/Button.svelte";
  import FlashBanner from "../../../lib/components/FlashBanner.svelte";
  import { showFlash, type FlashTone } from "../../../lib/stores/flash.svelte.js";

  const tones: FlashTone[] = ["neutral", "info", "success", "warning", "danger"];
  const messages: Record<FlashTone, string> = {
    neutral: "Changes saved",
    info: "Rebase started in the background",
    success: "Merge complete",
    warning: "2 sessions need your attention",
    danger: "Deploy failed — rolling back",
  };

  function toast(tone: FlashTone): void {
    showFlash(messages[tone], tone === "neutral" ? undefined : { tone });
  }
</script>

<div class="buttons">
  {#each tones as tone (tone)}
    <Button label={tone} onclick={() => toast(tone)} />
  {/each}
</div>
<FlashBanner top="44px" />

<style>
  .buttons {
    display: flex;
    flex-wrap: wrap;
    gap: var(--space-3);
  }
</style>
