<script lang="ts">
  import ListEnd from "../../../lib/components/ListEnd.svelte";
  import Table from "../../../lib/components/Table.svelte";
  import TableHeaderCell from "../../../lib/components/TableHeaderCell.svelte";
  import { MoreRows, appendBatch } from "../../../lib/utils/more-rows.svelte.js";

  interface Row {
    id: string;
    name: string;
    href: string;
  }
  const moreRows = new MoreRows();
  let result = $state<{ items: Row[]; next_cursor?: string }>({
    items: [{ id: "1", name: "Row one", href: "#1" }],
    next_cursor: "next",
  });
  function more() {
    if (!result.next_cursor) return;
    void moreRows.load(
      async (_signal) => ({
        items: [{ id: "2", name: "Row two", href: "#2" }],
        next_cursor: undefined,
      }),
      (batch) => {
        result = appendBatch(result, batch, (row) => row.id);
      },
    );
  }
</script>

<Table aria-label="Rows" unsorted>
  {#snippet header()}<TableHeaderCell label="Name" />{/snippet}
  {#each result.items as row (row.id)}
    <tr data-list-row={row.id}><td><a href={row.href}>{row.name}</a></td></tr>
  {/each}
  <ListEnd
    rows={moreRows}
    more={!!result.next_cursor}
    idle={true}
    columns={1}
    label="rows"
    onmore={more}
  />
</Table>
