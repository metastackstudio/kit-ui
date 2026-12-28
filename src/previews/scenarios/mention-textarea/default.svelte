<script lang="ts">
  import MentionTextarea from "../../../lib/components/MentionTextarea.svelte";
  import type { MentionOption } from "../../../lib/components/mention.js";

  let value = $state("Review #KIT-102 before Friday");

  const issues = [
    { uid: "1", short_id: "KIT-101", title: "Fix markdown rendering", project_name: "kit-ui" },
    { uid: "2", short_id: "KIT-102", title: "Improve keyboard navigation", project_name: "kit-ui" },
    { uid: "3", short_id: "KIT-103", title: "Add dark mode", project_name: "kit-ui" },
    {
      uid: "4",
      short_id: "KIT-104",
      title: "Polish demo gallery previews",
      project_name: "kit-ui",
    },
    {
      uid: "5",
      short_id: "ADA-27",
      title: "Tune calendar month drill-down",
      project_name: "agentsview",
    },
  ];

  async function searchIssues(query: string): Promise<MentionOption[]> {
    const needle = query.trim().toLowerCase();
    return issues
      .filter(
        (issue) =>
          !needle ||
          issue.title.toLowerCase().includes(needle) ||
          issue.short_id.toLowerCase().includes(needle),
      )
      .map((issue) => ({
        id: issue.uid,
        insert: issue.short_id,
        label: issue.title,
        meta: issue.project_name,
      }));
  }
</script>

<div class="demo">
  <MentionTextarea
    bind:value
    search={searchIssues}
    rows={3}
    placeholder="Describe the task — type # to reference an issue"
    ariaLabel="Task description"
  />
  <p class="hint">
    A sample mention is already in the field. Type <code>#</code> to search sample issues such as
    <code>KIT-102</code> or <code>ADA-27</code>; arrow keys move through matches and Enter inserts
    one.
  </p>
  <p class="readout">value: <code>{value || "(empty)"}</code></p>
</div>

<style>
  .demo {
    display: flex;
    flex-direction: column;
    gap: var(--space-3);
    width: min(100%, 440px);
  }

  .hint,
  .readout {
    margin: 0;
    color: var(--text-muted);
    font-size: var(--font-size-xs);
  }

  code {
    font-family: var(--font-mono);
    font-size: var(--font-size-xs);
    color: var(--text-secondary);
  }
</style>
