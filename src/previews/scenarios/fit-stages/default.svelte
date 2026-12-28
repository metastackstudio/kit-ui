<script lang="ts">
  import CheckIcon from "@lucide/svelte/icons/check";
  import XIcon from "@lucide/svelte/icons/x";
  import Button from "../../../lib/components/Button.svelte";
  import FitStages from "../../../lib/components/FitStages.svelte";

  let stage = $state(0);
  let result = $state("");
</script>

{#snippet fullActions()}
  <Button tone="success" label="Approve" onclick={() => (result = "approved")} />
  <Button label="Request changes" onclick={() => (result = "changes")} />
{/snippet}
{#snippet iconActions()}
  <Button tone="success" ariaLabel="Approve" title="Approve" onclick={() => (result = "approved")}>
    <CheckIcon size="14" aria-hidden="true" />
  </Button>
  <Button ariaLabel="Request changes" title="Request changes" onclick={() => (result = "changes")}>
    <XIcon size="14" aria-hidden="true" />
  </Button>
{/snippet}

<FitStages bind:stage stages={[fullActions, iconActions]} />
<p role="status">{result || "No action yet"}</p>
