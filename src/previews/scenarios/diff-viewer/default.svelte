<script lang="ts">
  import PierreDiffViewer from "../../../lib/components/PierreDiffViewer.svelte";

  const patch = [
    "--- a/src/app.ts",
    "+++ b/src/app.ts",
    "@@ -1,3 +1,4 @@",
    " export function greet(name: string) {",
    "-  return `Hello, ${name}!`;",
    "+  return `Hello, ${name.trim()}!`;",
    " }",
    "+// Updated greeting",
  ].join("\n");
  const files = [{ path: "src/app.ts", status: "modified", patch, additions: 2, deletions: 1 }];
</script>

<PierreDiffViewer
  {files}
  sidebarWidth={200}
  pierreProps={() => ({ workerPool: null })}
  showViewedControls
/>
