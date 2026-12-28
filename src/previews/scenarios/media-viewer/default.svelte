<script lang="ts">
  import Button from "../../../lib/components/Button.svelte";
  import MediaViewer from "../../../lib/components/MediaViewer.svelte";
  import type { MediaViewerItem } from "../../../lib/utils/media-gallery.js";

  const image = (color: string, label: string) =>
    `data:image/svg+xml,${encodeURIComponent(
      `<svg xmlns="http://www.w3.org/2000/svg" width="320" height="180"><rect width="320" height="180" fill="${color}"/><text x="20" y="100" fill="white" font-size="24">${label}</text></svg>`,
    )}`;
  const items: MediaViewerItem[] = [
    { kind: "image", src: image("#475569", "Before"), alt: "Before" },
    { kind: "image", src: image("#1d4ed8", "After"), alt: "After" },
  ];
  let open = $state(false);
  let index = $state(0);
</script>

<Button label="Open media viewer" onclick={() => (open = true)} />
{#if open}
  <MediaViewer {items} bind:index onclose={() => (open = false)} />
{/if}
