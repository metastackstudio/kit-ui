<script lang="ts">
  import PierreFileDiff from "../../../lib/components/PierreFileDiff.svelte";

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
</script>

<PierreFileDiff
  file={{ path: "src/app.ts", patch }}
  viewMode="unified"
  workerPool={null}
  enableLineSelection
  onLineSelected={(range) => console.log(range)}
/>
