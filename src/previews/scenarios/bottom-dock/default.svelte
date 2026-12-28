<script lang="ts">
  import BottomDock from "../../../lib/components/BottomDock.svelte";
  import Button from "../../../lib/components/Button.svelte";
  import SegmentedControl from "../../../lib/components/SegmentedControl.svelte";

  let open = $state(true);
  let tab = $state("review");
  const tabs = [
    { value: "review", label: "Review" },
    { value: "log", label: "Log" },
    { value: "prompt", label: "Prompt" },
  ];
</script>

<div class="workspace">
  <main>…</main>
  <BottomDock
    {open}
    ariaLabel="Review details"
    initialHeight="50vh"
    minHeight="200px"
    maxHeight="80vh"
    onclose={() => (open = false)}
  >
    {#snippet header()}
      <SegmentedControl
        options={tabs}
        value={tab}
        onchange={(value) => (tab = value)}
        ariaLabel="Review detail view"
      />
    {/snippet}

    <section>Scrollable detail content</section>

    {#snippet footer()}
      <Button size="sm" label="Rerun" />
    {/snippet}
  </BottomDock>
</div>
