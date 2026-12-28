<script lang="ts">
  import Accordion from "../../../lib/components/Accordion.svelte";
  import Disclosure from "../../../lib/components/Disclosure.svelte";
</script>

<div class="stack">
  <Disclosure title="How are seats counted?" id="seats">
    Each person with access to the workspace uses one seat.
  </Disclosure>

  <Accordion exclusive>
    <Disclosure title="Billing">…</Disclosure>
    <Disclosure title="Security">…</Disclosure>
  </Accordion>
</div>

<style>
  .stack {
    display: flex;
    flex-direction: column;
    gap: var(--space-5);
  }
</style>
