<script lang="ts">
  import { Button, Progress } from "../../lib/index.js";
  import DemoSection from "../DemoSection.svelte";
  let completed = $state(3);
</script>

<DemoSection
  title="Progress"
  description="A named progress bar for persistent jobs and uploads."
  code={`<Progress label="Import projects" value={3} max={5} valueText="3 of 5 projects" showValue />\n<Progress label="Preparing upload" status="Running" />`}
>
  <div class="examples" data-demo="progress">
    <Progress
      label="Import projects"
      value={completed}
      max={5}
      valueText={`${completed} of 5 projects`}
      showValue
      status="Running"
    />
    <Button onclick={() => (completed = completed === 3 ? 4 : 3)}>Update progress</Button>
    <Progress label="Preparing upload" status="Running" />
    <Progress label="Indexing" value={65} showValue />
  </div>
</DemoSection>

<style>
  .examples {
    display: grid;
    gap: var(--space-4);
    width: 100%;
    max-width: 32rem;
  }
</style>
