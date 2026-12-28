<script lang="ts">
  import CodeBlock from "../../../lib/components/CodeBlock.svelte";

  const source = `export function greet(name: string): string {
  return \`Hello, \${name}!\`;
}`;
</script>

<CodeBlock code={source} language="ts" title="session.ts" lineNumbers />
