<script lang="ts">
  import ImageDiff from "../../../lib/components/ImageDiff.svelte";
  import type { ImageDiffMode } from "../../../lib/components/image-diff.js";

  const svg = (color: string, label: string) =>
    `data:image/svg+xml,${encodeURIComponent(
      `<svg xmlns="http://www.w3.org/2000/svg" width="320" height="180"><rect width="320" height="180" fill="${color}"/><text x="20" y="100" fill="white" font-size="24">${label}</text></svg>`,
    )}`;
  const beforeURL = svg("#475569", "Published");
  const afterURL = svg("#1d4ed8", "New");
  let mode = $state<ImageDiffMode>("swipe");
</script>

<ImageDiff
  before={{ src: beforeURL, alt: "Published dashboard", label: "Published", meta: "42 KB" }}
  after={{ src: afterURL, alt: "New dashboard", label: "New", meta: "44 KB" }}
  bind:mode
/>
