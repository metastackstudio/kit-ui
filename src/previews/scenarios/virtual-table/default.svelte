<script lang="ts">
  import TableHeaderCell from "../../../lib/components/TableHeaderCell.svelte";
  import { TableSort } from "../../../lib/components/table-sort.svelte.js";
  import VirtualTable from "../../../lib/components/VirtualTable.svelte";

  interface Review {
    id: string;
    project: string;
    completedAt: string;
  }
  const reviews: Review[] = Array.from({ length: 40 }, (_, index) => ({
    id: `review-${index + 1}`,
    project: `Project ${index + 1}`,
    completedAt: `2026-07-${String((index % 28) + 1).padStart(2, "0")}`,
  }));
  const sorter = new TableSort<Review>(
    { project: (r) => r.project, completed: (r) => r.completedAt },
    { key: "completed", direction: "desc" },
  );
</script>

<div class="host">
  <VirtualTable items={sorter.sort(reviews)} rowKey={(r) => r.id} aria-label="Reviews">
    {#snippet header()}
      <TableHeaderCell label="Project" sort={sorter} column="project" />
      <TableHeaderCell label="Completed" sort={sorter} column="completed" />
    {/snippet}
    {#snippet row(review)}
      <tr>
        <td><a href="#/reviews/{review.id}">{review.project}</a></td>
        <td>{review.completedAt}</td>
      </tr>
    {/snippet}
  </VirtualTable>
</div>

<style>
  .host {
    display: flex;
    flex-direction: column;
    height: 260px;
    min-width: 0;
    overflow: hidden;
    border: 1px solid var(--border-muted);
    border-radius: var(--radius-md);
    background: var(--bg-surface);
  }
</style>
