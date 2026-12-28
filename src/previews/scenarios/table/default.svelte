<script lang="ts">
  import Table from "../../../lib/components/Table.svelte";
  import TableHeaderCell from "../../../lib/components/TableHeaderCell.svelte";
  import { TableSort } from "../../../lib/components/table-sort.svelte.js";

  interface Job {
    id: number;
    status: string;
    cost: number;
  }
  const jobs: Job[] = [
    { id: 101, status: "passed", cost: 1.25 },
    { id: 102, status: "failed", cost: 2.4 },
    { id: 103, status: "passed", cost: 0.8 },
  ];
  const sorter = new TableSort<Job>(
    {
      id: (job) => job.id,
      status: (job) => job.status,
      cost: { value: (job) => job.cost, firstDirection: "desc" },
    },
    { key: "id" },
  );
</script>

<Table aria-label="Review jobs">
  {#snippet header()}
    <TableHeaderCell label="ID" sort={sorter} column="id" />
    <TableHeaderCell label="Status" sort={sorter} column="status" />
    <TableHeaderCell label="Cost" numeric sort={sorter} column="cost" />
  {/snippet}
  {#each sorter.sort(jobs) as job (job.id)}
    <tr>
      <td>#{job.id}</td>
      <td>{job.status}</td>
      <td>${job.cost.toFixed(2)}</td>
    </tr>
  {/each}
</Table>
