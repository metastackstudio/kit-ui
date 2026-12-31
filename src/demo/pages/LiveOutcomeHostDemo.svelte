<script lang="ts">
  import { Button, createLiveOutcome, LiveOutcomeHost } from "../../lib/index.js";
  import DemoSection from "../DemoSection.svelte";

  const outcome = createLiveOutcome();
</script>

<DemoSection
  title="Persistent outcomes"
  description="The regions are mounted empty before use. Results stay in the page until cleared or replaced, without moving focus."
  code={`const outcome = createLiveOutcome();
// Mount once in the app shell, outside busy content:
<LiveOutcomeHost {outcome} />
// After a successful operation:
await outcome.announce("status", "Changes saved.");`}
>
  <Button label="Save changes" onclick={() => outcome.announce("status", "Changes saved.")} />
  <Button label="Show error" onclick={() => outcome.announce("alert", "Save failed. Try again.")} />
  <Button
    label="Clear results"
    onclick={() => {
      outcome.clear("status");
      outcome.clear("alert");
    }}
  />
</DemoSection>
<LiveOutcomeHost {outcome} />
