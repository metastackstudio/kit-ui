<script lang="ts">
  import LoadError from "../../../lib/components/LoadError.svelte";

  let attempts = $state(0);
  function reload(): void {
    attempts += 1;
  }
</script>

<div class="pane">
  <LoadError title="Can't load activity" code={500} message="internal error" onretry={reload} />
  {#if attempts > 0}<p role="status">Retry attempts: {attempts}</p>{/if}
</div>
