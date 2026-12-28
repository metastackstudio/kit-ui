<script lang="ts">
  import ImagePreview from "../../../lib/components/ImagePreview.svelte";

  const dataURL = `data:image/svg+xml,${encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="320" height="180"><rect width="320" height="180" fill="#dbeafe"/><text x="24" y="100" fill="#1e3a8a" font-size="24">Screenshot</text></svg>',
  )}`;
</script>

<ImagePreview src={dataURL} alt="screenshot.png" />
