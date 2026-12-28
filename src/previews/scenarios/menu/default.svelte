<script lang="ts">
  import Menu from "../../../lib/components/Menu.svelte";
  import MenuContent from "../../../lib/components/MenuContent.svelte";
  import MenuItem from "../../../lib/components/MenuItem.svelte";
  import MenuSeparator from "../../../lib/components/MenuSeparator.svelte";
  import MenuTrigger from "../../../lib/components/MenuTrigger.svelte";

  let open = $state(false);
  let result = $state("none");
  function moveIssue(): void {
    result = "move";
  }
  function archiveIssue(): void {
    result = "archive";
  }
  function deleteIssue(): void {
    result = "delete";
  }
</script>

<Menu bind:open align="end">
  <MenuTrigger ariaLabel="Task actions">Actions</MenuTrigger>
  <MenuContent ariaLabel="Task actions">
    <MenuItem onselect={moveIssue}>Move issue</MenuItem>
    <MenuItem disabled onselect={archiveIssue}>Archive issue</MenuItem>
    <MenuSeparator />
    <MenuItem tone="danger" onselect={deleteIssue}>Delete issue</MenuItem>
  </MenuContent>
</Menu>
<p role="status">Last action: {result}</p>
