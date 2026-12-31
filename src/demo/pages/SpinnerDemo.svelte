<script lang="ts">
  import { Spinner } from "../../lib/index.js";
  import DemoSection from "../DemoSection.svelte";
</script>

<DemoSection
  title="Sizes"
  description="The spinner stays visible as a stationary complete ring when reduced motion is enabled. Pair it with visible loading text where the context is not clear."
  code={`<Spinner />
<Spinner size={16} />
<Spinner size={40} label="Loading sessions" />`}
>
  <Spinner size={16} />
  <Spinner />
  <Spinner size={40} label="Loading sessions" />
</DemoSection>
