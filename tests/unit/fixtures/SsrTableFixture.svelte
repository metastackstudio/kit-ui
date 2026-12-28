<script lang="ts">
  import Table from "../../../src/lib/components/Table.svelte";
  import TableHeaderCell from "../../../src/lib/components/TableHeaderCell.svelte";
</script>

<!-- TableHeaderCell needs Table's optional context for column width; rendering
     it through a real Table covers both components with valid markup. -->
<Table aria-label="People" unsorted>
  {#snippet header()}
    <TableHeaderCell label="Name" />
  {/snippet}
  <tr>
    <td>Ada</td>
  </tr>
</Table>
