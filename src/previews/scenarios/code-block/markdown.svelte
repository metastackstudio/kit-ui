<script lang="ts">
  import Markdown from "../../../lib/components/Markdown.svelte";

  const source = `## Rendered Markdown

A **sanitized** GFM document with a [link](https://svelte.dev) and a
\`\`\`ts
const answer = 42;
\`\`\`
`;
</script>

<Markdown {source} />
