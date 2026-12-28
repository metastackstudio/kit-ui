<script lang="ts">
  import MarkdownDiff from "../../../lib/components/MarkdownDiff.svelte";

  const before = "# Release notes\n\n- Fixed a **rendering** bug.\n- Added dark mode.";
  const after =
    "# Release notes\n\n- Fixed a **markdown** rendering bug.\n- Added dark mode.\n- Improved keyboard navigation.";
  const resolveDocHref = (href: string) => href;
  const resolveDocImage = (src: string, _side: string) => src;
</script>

<MarkdownDiff
  source={{ before, after }}
  viewMode="unified"
  options={{
    rewriteLinkHref: (href) => resolveDocHref(href),
    rewriteImageSrc: (src, side) => resolveDocImage(src, side),
  }}
/>
