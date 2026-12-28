<script lang="ts">
  import GitMergeIcon from "@lucide/svelte/icons/git-merge";
  import Button from "../../../lib/components/Button.svelte";
</script>

<div class="preview-row">
  <Button label="Merge request">
    <GitMergeIcon size="14" aria-hidden="true" />
  </Button>
  <Button>Merge request</Button>
</div>

<style>
  .preview-row {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--space-4);
  }
</style>
