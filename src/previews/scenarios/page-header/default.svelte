<script lang="ts">
  import ArrowLeftIcon from "@lucide/svelte/icons/arrow-left";
  import Button from "../../../lib/components/Button.svelte";
  import PageHeader from "../../../lib/components/PageHeader.svelte";

  let published = $state(false);
  function publish(): void {
    published = true;
  }
</script>

<PageHeader title="Release 2.4.0" description="Published builds for this version.">
  {#snippet before()}
    <a href="/releases"><ArrowLeftIcon size={14} aria-hidden="true" />Releases</a>
  {/snippet}
  {#snippet actions()}
    <Button
      label={published ? "Published" : "Publish"}
      surface="solid"
      tone="info"
      onclick={publish}
    />
  {/snippet}
</PageHeader>
