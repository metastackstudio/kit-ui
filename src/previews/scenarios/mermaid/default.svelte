<script lang="ts">
  import Markdown from "../../../lib/components/Markdown.svelte";
  import { createMarkdownRenderer } from "../../../lib/utils/markdown.js";
  import {
    initMarkdownMermaidRendering,
    mermaidCodeFence,
  } from "../../../lib/utils/markdown-mermaid.js";

  const renderer = createMarkdownRenderer({ codeFence: mermaidCodeFence });
  const source = `\`\`\`mermaid
graph LR
  A[Markdown source] --> B(createMarkdownRenderer)
  B -->|mermaidCodeFence| C[Themed diagram viewer]
\`\`\``;

  function mermaidRendering(node: HTMLElement) {
    const controller = initMarkdownMermaidRendering(node);
    return () => controller.disconnect();
  }
</script>

<div {@attach mermaidRendering}>
  <Markdown {renderer} {source} />
</div>
