<script lang="ts">
  import IconButton from "../../../src/lib/components/IconButton.svelte";

  let available = $state(0);
  let busyDisabled = $state(0);
  let rowClicks = $state(0);
  let rowKeys = $state(0);

  function row(node: HTMLElement) {
    const click = () => rowClicks++;
    const key = () => rowKeys++;
    node.addEventListener("click", click);
    node.addEventListener("keydown", key);
    node.addEventListener("keyup", key);
    return () => {
      node.removeEventListener("click", click);
      node.removeEventListener("keydown", key);
      node.removeEventListener("keyup", key);
    };
  }
</script>

<div {@attach row}>
  <IconButton ariaLabel="Available icon action" onclick={() => (available += 1)}>
    <span aria-hidden="true">A</span>
  </IconButton>
  <IconButton
    ariaLabel="Disabled busy action"
    busy
    busyLabel="Disabled busy action, working…"
    disabled
    onclick={() => (busyDisabled += 1)}
  >
    <span aria-hidden="true">B</span>
  </IconButton>
</div>
<output data-testid="icon-available">{available}</output>
<output data-testid="icon-busy-disabled">{busyDisabled}</output>
<output data-testid="icon-row-clicks">{rowClicks}</output>
<output data-testid="icon-row-keys">{rowKeys}</output>
